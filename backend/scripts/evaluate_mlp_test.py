
from pathlib import Path
import json

import numpy as np
import torch
import torch.nn as nn

from sklearn.metrics import (
    average_precision_score,
    roc_auc_score,
    precision_score,
    recall_score,
    f1_score,
    accuracy_score,
    confusion_matrix,
    classification_report,
)

ROOT = Path("backend/data/processed")
DATA_DIR = ROOT / "robust_model_ready"
MODEL_DIR = ROOT / "models" / "mlp_baseline"

CHECKPOINT = MODEL_DIR / "best_model.pt"
OUTPUT_PATH = MODEL_DIR / "test_metrics.json"

HIDDEN_DIM = 128
DROPOUT = 0.3
THRESHOLD = 0.5

device = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

print("Device:", device)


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

            nn.Linear(HIDDEN_DIM, 2),
        )

    def forward(self, x):
        return self.network(x)


# Load the held-out test arrays
X_test = np.load(DATA_DIR / "X_test.npy")
y_test = np.load(DATA_DIR / "y_test.npy")

print("Test features:", X_test.shape)
print("Test labels:", y_test.shape)

X_test_tensor = torch.from_numpy(
    X_test
).float().to(device)

# Load the best validation-selected checkpoint
model = MLP(X_test.shape[1]).to(device)

model.load_state_dict(
    torch.load(
        CHECKPOINT,
        map_location=device,
        weights_only=True,
    )
)

model.eval()

# Inference
with torch.no_grad():
    logits = model(X_test_tensor)

    probabilities = torch.softmax(
        logits, dim=1
    )[:, 1].cpu().numpy()

predictions = (
    probabilities >= THRESHOLD
).astype(np.int64)

# Metrics
cm = confusion_matrix(
    y_test, predictions, labels=[0, 1]
)

tn, fp, fn, tp = cm.ravel()

metrics = {
    "split": "test",
    "threshold": THRESHOLD,
    "num_test_nodes": int(len(y_test)),
    "attack_prevalence": float(np.mean(y_test)),
    "pr_auc": float(
        average_precision_score(
            y_test, probabilities
        )
    ),
    "roc_auc": float(
        roc_auc_score(
            y_test, probabilities
        )
    ),
    "precision": float(
        precision_score(
            y_test, predictions,
            zero_division=0,
        )
    ),
    "recall": float(
        recall_score(
            y_test, predictions,
            zero_division=0,
        )
    ),
    "f1": float(
        f1_score(
            y_test, predictions,
            zero_division=0,
        )
    ),
    "accuracy": float(
        accuracy_score(y_test, predictions)
    ),
    "confusion_matrix": cm.tolist(),
    "false_positive_rate": float(
        fp / (fp + tn)
    ) if (fp + tn) else 0.0,
    "specificity": float(
        tn / (tn + fp)
    ) if (tn + fp) else 0.0,
    "classification_report": classification_report(
        y_test,
        predictions,
        target_names=["BENIGN", "ATTACK"],
        zero_division=0,
        output_dict=True,
    ),
}

with open(OUTPUT_PATH, "w") as f:
    json.dump(metrics, f, indent=2)

print("\nMLP TEST RESULTS")
print(json.dumps(metrics, indent=2))
print("\nSaved:", OUTPUT_PATH)
