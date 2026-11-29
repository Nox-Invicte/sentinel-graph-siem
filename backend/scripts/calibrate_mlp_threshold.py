
import json
from pathlib import Path

import numpy as np
import pandas as pd
import torch
import torch.nn as nn

from sklearn.metrics import (
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
)


# ============================================================
# Configuration
# ============================================================

ROOT = Path(__file__).resolve().parents[2]

DATA_DIR = ROOT / "backend/data/processed/robust_model_ready"

MODEL_DIR = (
    ROOT
    / "backend/data/processed/models/mlp_baseline"
)

CHECKPOINT_PATH = MODEL_DIR / "best_model.pt"

OUTPUT_CSV = MODEL_DIR / "validation_thresholds.csv"
OUTPUT_JSON = MODEL_DIR / "selected_thresholds.json"

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

BATCH_SIZE = 4096

FPR_LIMIT = 0.01

THRESHOLDS = np.arange(
    0.01,
    1.00,
    0.01,
)


# ============================================================
# MLP Architecture
# Must match the architecture used during training.
# ============================================================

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


# ============================================================
# Load Validation Data
# ============================================================

print(f"Device: {DEVICE}")

X_val = np.load(DATA_DIR / "X_val.npy")
y_val = np.load(DATA_DIR / "y_val.npy")

print(f"Validation features: {X_val.shape}")
print(f"Validation labels: {y_val.shape}")

X_val = torch.tensor(
    X_val,
    dtype=torch.float32,
)

y_val = np.asarray(y_val).astype(int)


# ============================================================
# Load Model
# ============================================================

model = MLP(
    input_dim=X_val.shape[1],
    hidden_dim=128,
).to(DEVICE)

checkpoint = torch.load(
    CHECKPOINT_PATH,
    map_location=DEVICE,
    weights_only=True,
)

# Support either a raw state_dict or a checkpoint dictionary.
if isinstance(checkpoint, dict) and "state_dict" in checkpoint:
    state_dict = checkpoint["state_dict"]
elif isinstance(checkpoint, dict) and "model_state_dict" in checkpoint:
    state_dict = checkpoint["model_state_dict"]
else:
    state_dict = checkpoint

model.load_state_dict(state_dict)

model.eval()

print("MLP checkpoint loaded successfully.")


# ============================================================
# Validation Inference
# ============================================================

all_probabilities = []

with torch.no_grad():

    for start in range(0, len(X_val), BATCH_SIZE):

        end = min(
            start + BATCH_SIZE,
            len(X_val),
        )

        batch = X_val[start:end].to(DEVICE)

        logits = model(batch)

        probabilities = torch.softmax(
            logits,
            dim=1,
        )[:, 1]

        all_probabilities.append(
            probabilities.cpu().numpy()
        )

attack_probabilities = np.concatenate(
    all_probabilities
)

print("Validation inference completed.")


# ============================================================
# Threshold Evaluation
# ============================================================

results = []

for threshold in THRESHOLDS:

    predictions = (
        attack_probabilities >= threshold
    ).astype(int)

    tn, fp, fn, tp = confusion_matrix(
        y_val,
        predictions,
        labels=[0, 1],
    ).ravel()

    precision = precision_score(
        y_val,
        predictions,
        zero_division=0,
    )

    recall = recall_score(
        y_val,
        predictions,
        zero_division=0,
    )

    f1 = f1_score(
        y_val,
        predictions,
        zero_division=0,
    )

    fpr = fp / (fp + tn) if (fp + tn) else 0.0

    specificity = (
        tn / (tn + fp)
        if (tn + fp)
        else 0.0
    )

    results.append({
        "threshold": round(float(threshold), 2),
        "precision": float(precision),
        "recall": float(recall),
        "f1": float(f1),
        "false_positive_rate": float(fpr),
        "specificity": float(specificity),
        "true_positives": int(tp),
        "false_positives": int(fp),
        "true_negatives": int(tn),
        "false_negatives": int(fn),
    })


# ============================================================
# Select Operating Thresholds
# ============================================================

results_df = pd.DataFrame(results)

# Threshold with maximum validation F1.
best_f1_row = results_df.loc[
    results_df["f1"].idxmax()
]

# Threshold with maximum validation recall
# while satisfying FPR <= 1%.
eligible = results_df[
    results_df["false_positive_rate"] <= FPR_LIMIT
]

if eligible.empty:

    best_fpr_row = None

else:

    best_fpr_row = eligible.sort_values(
        by=["recall", "precision"],
        ascending=False,
    ).iloc[0]


# ============================================================
# Save Results
# ============================================================

results_df.to_csv(
    OUTPUT_CSV,
    index=False,
)

selected = {
    "split": "validation",
    "fpr_constraint": FPR_LIMIT,

    "max_f1_threshold": float(
        best_f1_row["threshold"]
    ),

    "max_f1_metrics": {
        key: float(best_f1_row[key])
        for key in [
            "precision",
            "recall",
            "f1",
            "false_positive_rate",
            "specificity",
        ]
    },

    "fpr_constrained_threshold": (
        float(best_fpr_row["threshold"])
        if best_fpr_row is not None
        else None
    ),

    "fpr_constrained_metrics": (
        {
            key: float(best_fpr_row[key])
            for key in [
                "precision",
                "recall",
                "f1",
                "false_positive_rate",
                "specificity",
            ]
        }
        if best_fpr_row is not None
        else None
    ),
}

with open(OUTPUT_JSON, "w") as f:

    json.dump(
        selected,
        f,
        indent=2,
    )


# ============================================================
# Display Results
# ============================================================

print("\nMLP VALIDATION THRESHOLD CALIBRATION")

print("\nMaximum F1 threshold:")
print(
    best_f1_row[
        [
            "threshold",
            "precision",
            "recall",
            "f1",
            "false_positive_rate",
        ]
    ].to_string()
)

print("\nMaximum Recall with FPR <= 1%:")

if best_fpr_row is not None:

    print(
        best_fpr_row[
            [
                "threshold",
                "precision",
                "recall",
                "f1",
                "false_positive_rate",
            ]
        ].to_string()
    )

else:

    print("No threshold satisfies the FPR constraint.")

print(f"\nSaved threshold sweep: {OUTPUT_CSV}")
print(f"Saved selected thresholds: {OUTPUT_JSON}")

