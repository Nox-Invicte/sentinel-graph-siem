
from pathlib import Path
import json
import random

import numpy as np
import torch
import torch.nn as nn
from sklearn.metrics import (
    average_precision_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
)
from torch.utils.data import TensorDataset, DataLoader

# --------------------------------------------------
# Configuration
# --------------------------------------------------

SEED = 42
EPOCHS = 40
PATIENCE = 8
BATCH_SIZE = 2048
HIDDEN_DIM = 128
DROPOUT = 0.3
LEARNING_RATE = 0.001
WEIGHT_DECAY = 0.0005

ROOT = Path("backend/data/processed")
DATA_DIR = ROOT / "robust_model_ready"

MODEL_DIR = ROOT / "models" / "mlp_baseline"
MODEL_DIR.mkdir(parents=True, exist_ok=True)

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
# Load prepared arrays
# --------------------------------------------------

X_train = np.load(DATA_DIR / "X_train.npy")
y_train = np.load(DATA_DIR / "y_train.npy")

X_val = np.load(DATA_DIR / "X_val.npy")
y_val = np.load(DATA_DIR / "y_val.npy")

print("Train:", X_train.shape, y_train.shape)
print("Validation:", X_val.shape, y_val.shape)

# --------------------------------------------------
# Convert to tensors
# --------------------------------------------------

train_dataset = TensorDataset(
    torch.from_numpy(X_train).float(),
    torch.from_numpy(y_train).long(),
)

train_loader = DataLoader(
    train_dataset,
    batch_size=BATCH_SIZE,
    shuffle=True,
    num_workers=0,
    pin_memory=torch.cuda.is_available(),
)

X_val = torch.from_numpy(X_val).float().to(device)
y_val = torch.from_numpy(y_val).long().to(device)

num_features = X_train.shape[1]
num_classes = 2

# --------------------------------------------------
# Class weights
# --------------------------------------------------

class_counts = torch.bincount(
    torch.from_numpy(y_train).long(),
    minlength=num_classes,
).float()

class_weights = (
    class_counts.sum()
    / (num_classes * class_counts)
).to(device)

print("Class counts:", class_counts.tolist())
print("Class weights:", class_weights.tolist())

# --------------------------------------------------
# MLP model
# --------------------------------------------------

class MLP(nn.Module):
    def __init__(self, input_dim):
        super().__init__()

        self.network = nn.Sequential(
            nn.Linear(input_dim, HIDDEN_DIM),
            nn.ReLU(),
            nn.Dropout(DROPOUT),

            nn.Linear(HIDDEN_DIM, HIDDEN_DIM),
            nn.ReLU(),
            nn.Dropout(DROPOUT),

            nn.Linear(HIDDEN_DIM, num_classes),
        )

    def forward(self, x):
        return self.network(x)


model = MLP(num_features).to(device)

optimizer = torch.optim.Adam(
    model.parameters(),
    lr=LEARNING_RATE,
    weight_decay=WEIGHT_DECAY,
)

# --------------------------------------------------
# Validation
# --------------------------------------------------

@torch.no_grad()
def evaluate_validation():
    model.eval()

    logits = model(X_val)

    probabilities = torch.softmax(
        logits, dim=1
    )[:, 1].cpu().numpy()

    predictions = (
        probabilities >= 0.5
    ).astype(np.int64)

    true_labels = y_val.cpu().numpy()

    return {
        "pr_auc": float(
            average_precision_score(
                true_labels, probabilities
            )
        ),
        "precision": float(
            precision_score(
                true_labels,
                predictions,
                zero_division=0,
            )
        ),
        "recall": float(
            recall_score(
                true_labels,
                predictions,
                zero_division=0,
            )
        ),
        "f1": float(
            f1_score(
                true_labels,
                predictions,
                zero_division=0,
            )
        ),
        "confusion_matrix": confusion_matrix(
            true_labels, predictions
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
    total_loss = 0.0
    total_samples = 0

    for batch_x, batch_y in train_loader:
        batch_x = batch_x.to(
            device, non_blocking=True
        )
        batch_y = batch_y.to(
            device, non_blocking=True
        )

        optimizer.zero_grad()

        logits = model(batch_x)

        loss = nn.functional.cross_entropy(
            logits,
            batch_y,
            weight=class_weights,
        )

        loss.backward()
        optimizer.step()

        total_loss += loss.item() * batch_x.size(0)
        total_samples += batch_x.size(0)

    train_loss = total_loss / total_samples
    metrics = evaluate_validation()

    record = {
        "epoch": epoch,
        "train_loss": float(train_loss),
        **metrics,
    }

    history.append(record)

    print(
        f"Epoch {epoch:02d} | "
        f"Loss {train_loss:.4f} | "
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
# Save artifacts
# --------------------------------------------------

with open(MODEL_DIR / "training_history.json", "w") as f:
    json.dump(history, f, indent=2)

config = {
    "architecture": "MLP",
    "input_features": num_features,
    "hidden_dim": HIDDEN_DIM,
    "num_classes": num_classes,
    "dropout": DROPOUT,
    "batch_size": BATCH_SIZE,
    "learning_rate": LEARNING_RATE,
    "weight_decay": WEIGHT_DECAY,
    "seed": SEED,
    "best_validation_pr_auc": best_pr_auc,
    "device": str(device),
}

with open(MODEL_DIR / "config.json", "w") as f:
    json.dump(config, f, indent=2)

print("\nMLP TRAINING COMPLETE")
print("Best validation PR-AUC:", best_pr_auc)
print("Artifacts:", MODEL_DIR)
