
from pathlib import Path
import json
import random

import numpy as np
import torch
import torch.nn.functional as F
from torch_geometric.nn import SAGEConv
from sklearn.metrics import (
    average_precision_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
)

# --------------------------------------------------
# Configuration
# --------------------------------------------------

SEED = 42
EPOCHS = 40
PATIENCE = 8
HIDDEN_DIM = 64
DROPOUT = 0.3
LEARNING_RATE = 0.001
WEIGHT_DECAY = 0.0005

ROOT = Path("backend/data/processed")
MODEL_DIR = ROOT / "models" / "graphsage_baseline"
MODEL_DIR.mkdir(parents=True, exist_ok=True)

GRAPH_PATH = ROOT / "graph_train" / "train_graph.npz"
VAL_PATH = ROOT / "graph_eval" / "val_neighbors.npz"

# --------------------------------------------------
# Reproducibility
# --------------------------------------------------

random.seed(SEED)
np.random.seed(SEED)
torch.manual_seed(SEED)

if torch.cuda.is_available():
    torch.cuda.manual_seed_all(SEED)

device = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

print("Device:", device)

# --------------------------------------------------
# Load training graph
# --------------------------------------------------

graph = np.load(GRAPH_PATH)

x_train = torch.from_numpy(graph["x"]).float()
y_train = torch.from_numpy(graph["y"]).long()
train_edge_index = torch.from_numpy(
    graph["edge_index"]
).long()

del graph

# --------------------------------------------------
# Load validation nodes and their training neighbors
# --------------------------------------------------

val_data = np.load(VAL_PATH)

x_val = torch.from_numpy(val_data["x"]).float()
y_val = torch.from_numpy(val_data["y"]).long()
val_edge_index = torch.from_numpy(
    val_data["edge_index"]
).long()

del val_data

num_features = x_train.shape[1]
num_classes = 2

print("Training nodes:", x_train.shape[0])
print("Validation nodes:", x_val.shape[0])
print("Features:", num_features)
print("Training edges:", train_edge_index.shape[1])
print("Validation edges:", val_edge_index.shape[1])

# --------------------------------------------------
# Class weights
# --------------------------------------------------

class_counts = torch.bincount(
    y_train, minlength=num_classes
).float()

class_weights = (
    class_counts.sum() / (num_classes * class_counts)
)

print("Class counts:", class_counts.tolist())
print("Class weights:", class_weights.tolist())

# --------------------------------------------------
# Move tensors to GPU
# --------------------------------------------------

x_train = x_train.to(device)
y_train = y_train.to(device)
train_edge_index = train_edge_index.to(device)

x_val = x_val.to(device)
y_val = y_val.to(device)
val_edge_index = val_edge_index.to(device)

class_weights = class_weights.to(device)

# --------------------------------------------------
# GraphSAGE model
# --------------------------------------------------

class GraphSAGE(torch.nn.Module):
    def __init__(self):
        super().__init__()

        self.conv1 = SAGEConv(
            num_features, HIDDEN_DIM
        )

        self.conv2 = SAGEConv(
            HIDDEN_DIM, num_classes
        )

    def forward(self, x, edge_index):
        x = self.conv1(x, edge_index)
        x = F.relu(x)
        x = F.dropout(
            x, p=DROPOUT, training=self.training
        )

        x = self.conv2(x, edge_index)

        return x


model = GraphSAGE().to(device)

optimizer = torch.optim.Adam(
    model.parameters(),
    lr=LEARNING_RATE,
    weight_decay=WEIGHT_DECAY,
)

# --------------------------------------------------
# Inductive validation
# --------------------------------------------------

@torch.no_grad()
def evaluate_validation():
    model.eval()

    # Compute hidden representations for training nodes
    train_h1 = model.conv1(
        x_train, train_edge_index
    )
    train_h1 = F.relu(train_h1)

    # Validation nodes aggregate from training nodes only
    val_h1 = model.conv1(
        (x_train, x_val),
        val_edge_index,
        size=(x_train.size(0), x_val.size(0)),
    )
    val_h1 = F.relu(val_h1)

    # Second layer: training hidden states -> validation
    val_logits = model.conv2(
        (train_h1, val_h1),
        val_edge_index,
        size=(x_train.size(0), x_val.size(0)),
    )

    probabilities = torch.softmax(
        val_logits, dim=1
    )[:, 1]

    predictions = (
        probabilities >= 0.5
    ).long()

    y_true = y_val.cpu().numpy()
    y_pred = predictions.cpu().numpy()
    y_prob = probabilities.cpu().numpy()

    return {
        "pr_auc": float(
            average_precision_score(y_true, y_prob)
        ),
        "precision": float(
            precision_score(
                y_true, y_pred, zero_division=0
            )
        ),
        "recall": float(
            recall_score(
                y_true, y_pred, zero_division=0
            )
        ),
        "f1": float(
            f1_score(
                y_true, y_pred, zero_division=0
            )
        ),
        "confusion_matrix": confusion_matrix(
            y_true, y_pred
        ).tolist(),
    }


# --------------------------------------------------
# Training loop
# --------------------------------------------------

best_pr_auc = -1.0
epochs_without_improvement = 0
history = []

for epoch in range(1, EPOCHS + 1):
    model.train()
    optimizer.zero_grad()

    logits = model(
        x_train, train_edge_index
    )

    loss = F.cross_entropy(
        logits,
        y_train,
        weight=class_weights,
    )

    loss.backward()
    optimizer.step()

    metrics = evaluate_validation()

    record = {
        "epoch": epoch,
        "train_loss": float(loss.item()),
        **metrics,
    }

    history.append(record)

    print(
        f"Epoch {epoch:02d} | "
        f"Loss {loss.item():.4f} | "
        f"Val PR-AUC {metrics['pr_auc']:.4f} | "
        f"F1 {metrics['f1']:.4f} | "
        f"Recall {metrics['recall']:.4f}"
    )

    if metrics["pr_auc"] > best_pr_auc:
        best_pr_auc = metrics["pr_auc"]
        epochs_without_improvement = 0

        torch.save(
            model.state_dict(),
            MODEL_DIR / "best_model.pt",
        )

        with open(
            MODEL_DIR / "best_metrics.json",
            "w",
        ) as f:
            json.dump(record, f, indent=2)

        print("  Saved best checkpoint.")

    else:
        epochs_without_improvement += 1

    if epochs_without_improvement >= PATIENCE:
        print("Early stopping.")
        break

# --------------------------------------------------
# Save training history and configuration
# --------------------------------------------------

with open(MODEL_DIR / "training_history.json", "w") as f:
    json.dump(history, f, indent=2)

config = {
    "architecture": "GraphSAGE",
    "num_layers": 2,
    "input_features": num_features,
    "hidden_dim": HIDDEN_DIM,
    "num_classes": num_classes,
    "dropout": DROPOUT,
    "learning_rate": LEARNING_RATE,
    "weight_decay": WEIGHT_DECAY,
    "seed": SEED,
    "best_validation_pr_auc": best_pr_auc,
    "device": str(device),
}

with open(MODEL_DIR / "config.json", "w") as f:
    json.dump(config, f, indent=2)

print("\nTRAINING COMPLETE")
print("Best validation PR-AUC:", best_pr_auc)
print("Artifacts:", MODEL_DIR)
