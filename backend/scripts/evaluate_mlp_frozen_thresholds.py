
import json
from pathlib import Path

import numpy as np
import pandas as pd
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
)


ROOT = Path(__file__).resolve().parents[2]

DATA_DIR = ROOT / "backend/data/processed/robust_model_ready"
MODEL_DIR = ROOT / "backend/data/processed/models/mlp_baseline"

CHECKPOINT_PATH = MODEL_DIR / "best_model.pt"
THRESHOLD_PATH = MODEL_DIR / "selected_thresholds.json"

OUTPUT_PATH = MODEL_DIR / "frozen_threshold_test_metrics.json"

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

BATCH_SIZE = 4096


# Frozen thresholds selected from validation.
with open(THRESHOLD_PATH, "r") as f:
    selected = json.load(f)

THRESHOLDS = {
    "validation_max_f1": selected["max_f1_threshold"],
    "validation_fpr_1_percent": selected[
        "fpr_constrained_threshold"
    ],
}


class MLP(nn.Module):
    def __init__(self, input_dim=65, hidden_dim=128):
        super().__init__()

        self.network = nn.Sequential(
            nn.Linear(input_dim, hidden_dim),
            nn.ReLU(),
            nn.Dropout(0.3),

            nn.Linear(hidden_dim, hidden_dim),
            nn.ReLU(),
            nn.Dropout(0.3),

            nn.Linear(hidden_dim, 2),
        )

    def forward(self, x):
        return self.network(x)


# Load test data.
X_test = np.load(DATA_DIR / "X_test.npy")
y_test = np.load(DATA_DIR / "y_test.npy").astype(int)

print(f"Device: {DEVICE}")
print(f"Test features: {X_test.shape}")
print(f"Test labels: {y_test.shape}")

# Load trained model.
model = MLP(
    input_dim=X_test.shape[1],
    hidden_dim=128,
).to(DEVICE)

checkpoint = torch.load(
    CHECKPOINT_PATH,
    map_location=DEVICE,
    weights_only=True,
)

if "state_dict" in checkpoint:
    state_dict = checkpoint["state_dict"]
elif "model_state_dict" in checkpoint:
    state_dict = checkpoint["model_state_dict"]
else:
    state_dict = checkpoint

model.load_state_dict(state_dict)
model.eval()

# Generate test probabilities once.
probabilities = []

with torch.no_grad():
    for start in range(0, len(X_test), BATCH_SIZE):
        end = min(start + BATCH_SIZE, len(X_test))

        batch = torch.tensor(
            X_test[start:end],
            dtype=torch.float32,
            device=DEVICE,
        )

        logits = model(batch)

        attack_prob = torch.softmax(
            logits,
            dim=1,
        )[:, 1]

        probabilities.append(
            attack_prob.cpu().numpy()
        )

attack_probabilities = np.concatenate(probabilities)

# Threshold-independent metrics.
pr_auc = average_precision_score(
    y_test,
    attack_probabilities,
)

roc_auc = roc_auc_score(
    y_test,
    attack_probabilities,
)

results = {
    "split": "test",
    "thresholds_selected_on": "validation",
    "num_test_nodes": int(len(y_test)),
    "attack_prevalence": float(y_test.mean()),
    "pr_auc": float(pr_auc),
    "roc_auc": float(roc_auc),
    "operating_points": {},
}

# Evaluate each frozen threshold.
for name, threshold in THRESHOLDS.items():

    if threshold is None:
        continue

    predictions = (
        attack_probabilities >= threshold
    ).astype(int)

    tn, fp, fn, tp = confusion_matrix(
        y_test,
        predictions,
        labels=[0, 1],
    ).ravel()

    fpr = fp / (fp + tn) if (fp + tn) else 0.0
    specificity = tn / (tn + fp) if (tn + fp) else 0.0

    results["operating_points"][name] = {
        "threshold": float(threshold),
        "precision": float(
            precision_score(
                y_test,
                predictions,
                zero_division=0,
            )
        ),
        "recall": float(
            recall_score(
                y_test,
                predictions,
                zero_division=0,
            )
        ),
        "f1": float(
            f1_score(
                y_test,
                predictions,
                zero_division=0,
            )
        ),
        "accuracy": float(
            accuracy_score(y_test, predictions)
        ),
        "false_positive_rate": float(fpr),
        "specificity": float(specificity),
        "confusion_matrix": [
            [int(tn), int(fp)],
            [int(fn), int(tp)],
        ],
    }

with open(OUTPUT_PATH, "w") as f:
    json.dump(results, f, indent=2)

print("\nMLP FROZEN-THRESHOLD TEST RESULTS")
print(json.dumps(results, indent=2))

print(f"\nSaved: {OUTPUT_PATH}")
