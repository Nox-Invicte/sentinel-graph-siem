import json
import random
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F

from sklearn.metrics import (
    average_precision_score,
    roc_auc_score,
    precision_score,
    recall_score,
    f1_score,
)

from torch_geometric.nn import SAGEConv


# ============================================================
# Configuration
# ============================================================

ROOT = Path(__file__).resolve().parents[2]

DATA_DIR = ROOT / "backend/data/processed"
MODEL_DIR = DATA_DIR / "models"

ROBUST_DIR = DATA_DIR / "robust_model_ready"
GRAPH_DIR = DATA_DIR / "graph_train"
EVAL_GRAPH_DIR = DATA_DIR / "graph_eval"

MLP_DIR = MODEL_DIR / "mlp_baseline"
SAGE_DIR = MODEL_DIR / "graphsage_baseline"

OUTPUT_DIR = MODEL_DIR / "hybrid_baseline"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

SEED = 42
HIDDEN_DIM = 64
MLP_HIDDEN_DIM = 128
DROPOUT = 0.3

EPOCHS = 35
PATIENCE = 7
LEARNING_RATE = 0.0005
WEIGHT_DECAY = 0.0005

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)


# ============================================================
# Reproducibility
# ============================================================

random.seed(SEED)
np.random.seed(SEED)
torch.manual_seed(SEED)

if torch.cuda.is_available():
    torch.cuda.manual_seed_all(SEED)

print(f"Device: {DEVICE}")


# ============================================================
# Load robust-preprocessed features
# ============================================================

X_train = np.load(ROBUST_DIR / "X_train.npy")
y_train = np.load(ROBUST_DIR / "y_train.npy")

X_val = np.load(ROBUST_DIR / "X_val.npy")
y_val = np.load(ROBUST_DIR / "y_val.npy")

X_train = torch.tensor(
    X_train, dtype=torch.float32, device=DEVICE
)

y_train = torch.tensor(
    y_train, dtype=torch.long, device=DEVICE
)

X_val = torch.tensor(
    X_val, dtype=torch.float32, device=DEVICE
)

y_val_np = np.asarray(y_val, dtype=np.int64)


# ============================================================
# Load graph structures
# ============================================================

train_graph = np.load(
    GRAPH_DIR / "train_graph.npz"
)

val_graph = np.load(
    EVAL_GRAPH_DIR / "val_neighbors.npz"
)

train_edge_index = torch.tensor(
    train_graph["edge_index"],
    dtype=torch.long,
    device=DEVICE,
)

val_edge_index = torch.tensor(
    val_graph["edge_index"],
    dtype=torch.long,
    device=DEVICE,
)

print(f"Training nodes: {X_train.shape[0]}")
print(f"Validation nodes: {X_val.shape[0]}")
print(f"Training edges: {train_edge_index.shape[1]}")
print(f"Validation edges: {val_edge_index.shape[1]}")


# ============================================================
# Model
# ============================================================

class HybridModel(nn.Module):

    def __init__(self, input_dim):
        super().__init__()

        # Feature branch: 65 -> 128 -> 128 -> 64
        self.feature_encoder = nn.Sequential(
            nn.Linear(input_dim, MLP_HIDDEN_DIM),
            nn.ReLU(),
            nn.Dropout(DROPOUT),

            nn.Linear(MLP_HIDDEN_DIM, MLP_HIDDEN_DIM),
            nn.ReLU(),
            nn.Dropout(DROPOUT),

            nn.Linear(MLP_HIDDEN_DIM, HIDDEN_DIM),
            nn.ReLU(),
        )

        # Graph branch: 65 -> 64
        self.graph_conv = SAGEConv(
            input_dim,
            HIDDEN_DIM,
        )

        # Fusion: 64 + 64 -> 128 -> 64 -> 2
        self.fusion = nn.Sequential(
            nn.Linear(HIDDEN_DIM * 2, HIDDEN_DIM * 2),
            nn.ReLU(),
            nn.Dropout(DROPOUT),

            nn.Linear(HIDDEN_DIM * 2, HIDDEN_DIM),
            nn.ReLU(),
            nn.Dropout(DROPOUT),

            nn.Linear(HIDDEN_DIM, 2),
        )

    def forward_train(self, x, edge_index):

        feature_embedding = self.feature_encoder(x)

        graph_embedding = self.graph_conv(
            x, edge_index
        )

        graph_embedding = F.relu(graph_embedding)

        graph_embedding = F.dropout(
            graph_embedding,
            p=DROPOUT,
            training=self.training,
        )

        combined = torch.cat(
            [feature_embedding, graph_embedding],
            dim=1,
        )

        return self.fusion(combined)

    def forward_inductive(
        self,
        x_train,
        x_eval,
        eval_edge_index,
    ):

        feature_embedding = self.feature_encoder(
            x_eval
        )

        # Only training nodes are graph neighbors.
        graph_embedding = self.graph_conv(
            (x_train, x_eval),
            eval_edge_index,
        )

        graph_embedding = F.relu(graph_embedding)

        combined = torch.cat(
            [feature_embedding, graph_embedding],
            dim=1,
        )

        return self.fusion(combined)


model = HybridModel(
    input_dim=X_train.shape[1]
).to(DEVICE)


# ============================================================
# Initialize from existing baseline checkpoints
# ============================================================

def load_state_dict(path):

    checkpoint = torch.load(
        path,
        map_location=DEVICE,
        weights_only=True,
    )

    if isinstance(checkpoint, dict):

        if "model_state_dict" in checkpoint:
            checkpoint = checkpoint["model_state_dict"]

        elif "state_dict" in checkpoint:
            checkpoint = checkpoint["state_dict"]

    return checkpoint


# Initialize feature branch from trained MLP.
mlp_state = load_state_dict(
    MLP_DIR / "best_model.pt"
)

model.feature_encoder[0].load_state_dict({
    "weight": mlp_state["network.0.weight"],
    "bias": mlp_state["network.0.bias"],
})

model.feature_encoder[3].load_state_dict({
    "weight": mlp_state["network.3.weight"],
    "bias": mlp_state["network.3.bias"],
})


# Initialize graph branch from trained GraphSAGE.
sage_state = load_state_dict(
    SAGE_DIR / "best_model.pt"
)

graph_conv_state = {
    key.replace("conv1.", "", 1): value
    for key, value in sage_state.items()
    if key.startswith("conv1.")
}

model.graph_conv.load_state_dict(
    graph_conv_state
)

print("MLP and GraphSAGE branch initialization complete.")


# ============================================================
# Loss and optimizer
# ============================================================

class_counts = torch.bincount(
    y_train,
    minlength=2,
).float()

class_weights = (
    class_counts.sum() / (2.0 * class_counts)
).to(DEVICE)

criterion = nn.CrossEntropyLoss(
    weight=class_weights
)

optimizer = torch.optim.Adam(
    model.parameters(),
    lr=LEARNING_RATE,
    weight_decay=WEIGHT_DECAY,
)


# ============================================================
# Validation
# ============================================================

@torch.no_grad()
def evaluate_validation():

    model.eval()

    logits = model.forward_inductive(
        X_train,
        X_val,
        val_edge_index,
    )

    probabilities = torch.softmax(
        logits, dim=1
    )[:, 1].cpu().numpy()

    predictions = (
        probabilities >= 0.5
    ).astype(np.int64)

    metrics = {
        "pr_auc": float(
            average_precision_score(
                y_val_np,
                probabilities,
            )
        ),

        "roc_auc": float(
            roc_auc_score(
                y_val_np,
                probabilities,
            )
        ),

        "precision_at_0_5": float(
            precision_score(
                y_val_np,
                predictions,
                zero_division=0,
            )
        ),

        "recall_at_0_5": float(
            recall_score(
                y_val_np,
                predictions,
                zero_division=0,
            )
        ),

        "f1_at_0_5": float(
            f1_score(
                y_val_np,
                predictions,
                zero_division=0,
            )
        ),
    }

    return metrics, probabilities


# ============================================================
# Training
# ============================================================

best_pr_auc = -1.0
best_epoch = 0
epochs_without_improvement = 0

history = []

for epoch in range(1, EPOCHS + 1):

    model.train()
    optimizer.zero_grad()

    logits = model.forward_train(
        X_train,
        train_edge_index,
    )

    loss = criterion(
        logits,
        y_train,
    )

    loss.backward()

    optimizer.step()

    val_metrics, val_probabilities = (
        evaluate_validation()
    )

    current_pr_auc = val_metrics["pr_auc"]

    record = {
        "epoch": epoch,
        "train_loss": float(loss.item()),
        **val_metrics,
    }

    history.append(record)

    print(
        f"Epoch {epoch:02d}/{EPOCHS} | "
        f"Loss {loss.item():.4f} | "
        f"Val PR-AUC {current_pr_auc:.4f} | "
        f"Val ROC-AUC {val_metrics['roc_auc']:.4f}"
    )

    if current_pr_auc > best_pr_auc:

        best_pr_auc = current_pr_auc
        best_epoch = epoch
        epochs_without_improvement = 0

        torch.save(
            model.state_dict(),
            OUTPUT_DIR / "best_model.pt",
        )

        np.save(
            OUTPUT_DIR / "best_validation_probabilities.npy",
            val_probabilities,
        )

        with open(
            OUTPUT_DIR / "best_metrics.json",
            "w",
        ) as file:

            json.dump(
                {
                    "best_epoch": best_epoch,
                    "best_validation_pr_auc": best_pr_auc,
                    **val_metrics,
                },
                file,
                indent=2,
            )

    else:

        epochs_without_improvement += 1

    if epochs_without_improvement >= PATIENCE:

        print(
            f"Early stopping at epoch {epoch}."
        )

        break


# ============================================================
# Save experiment artifacts
# ============================================================

with open(
    OUTPUT_DIR / "training_history.json",
    "w",
) as file:

    json.dump(
        history,
        file,
        indent=2,
    )


config = {
    "architecture": "Hybrid_MLP_GraphSAGE",
    "input_features": int(X_train.shape[1]),
    "mlp_hidden_dim": MLP_HIDDEN_DIM,
    "graph_hidden_dim": HIDDEN_DIM,
    "fusion_input_dim": HIDDEN_DIM * 2,
    "num_classes": 2,
    "dropout": DROPOUT,
    "epochs_requested": EPOCHS,
    "best_epoch": best_epoch,
    "patience": PATIENCE,
    "learning_rate": LEARNING_RATE,
    "weight_decay": WEIGHT_DECAY,
    "seed": SEED,
    "device": str(DEVICE),
    "initialized_from": [
        "mlp_baseline/best_model.pt",
        "graphsage_baseline/best_model.pt",
    ],
    "validation_selection_metric": "PR-AUC",
    "graph_protocol": "inductive_train_to_eval",
}

with open(
    OUTPUT_DIR / "config.json",
    "w",
) as file:

    json.dump(
        config,
        file,
        indent=2,
    )


print("\nHYBRID TRAINING COMPLETE")
print(f"Best epoch: {best_epoch}")
print(f"Best validation PR-AUC: {best_pr_auc:.6f}")
print(f"Artifacts: {OUTPUT_DIR}")
