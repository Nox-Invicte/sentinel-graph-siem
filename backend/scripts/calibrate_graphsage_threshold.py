
from pathlib import Path
import json

import numpy as np
import pandas as pd
import torch
import torch.nn.functional as F

from torch_geometric.nn import SAGEConv
from sklearn.metrics import (
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
)


# ============================================================
# Paths and configuration
# ============================================================

ROOT = Path("backend/data/processed")

GRAPH_PATH = ROOT / "graph_train" / "train_graph.npz"
VAL_PATH = ROOT / "graph_eval" / "val_neighbors.npz"

MODEL_DIR = ROOT / "models" / "graphsage_baseline"
CHECKPOINT = MODEL_DIR / "best_model.pt"

OUTPUT_CSV = MODEL_DIR / "validation_thresholds.csv"
OUTPUT_JSON = MODEL_DIR / "selected_thresholds.json"

HIDDEN_DIM = 64
DROPOUT = 0.3

FPR_LIMIT = 0.01

THRESHOLDS = np.arange(
    0.01,
    1.00,
    0.01,
)

device = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

print("Device:", device)


# ============================================================
# GraphSAGE architecture
# Must match the trained model.
# ============================================================

class GraphSAGE(torch.nn.Module):

    def __init__(self, num_features):
        super().__init__()

        self.conv1 = SAGEConv(
            num_features,
            HIDDEN_DIM,
        )

        self.conv2 = SAGEConv(
            HIDDEN_DIM,
            2,
        )

    def forward(self, x, edge_index):

        x = self.conv1(x, edge_index)
        x = F.relu(x)

        x = F.dropout(
            x,
            p=DROPOUT,
            training=self.training,
        )

        return self.conv2(x, edge_index)


# ============================================================
# Load training graph
# ============================================================

train_data = np.load(GRAPH_PATH)

x_train = torch.from_numpy(
    train_data["x"]
).float().to(device)

train_edge_index = torch.from_numpy(
    train_data["edge_index"]
).long().to(device)

del train_data

print("Training nodes:", x_train.shape[0])


# ============================================================
# Load validation nodes and train-to-validation edges
# ============================================================

val_data = np.load(VAL_PATH)

x_val = torch.from_numpy(
    val_data["x"]
).float().to(device)

y_val = val_data["y"].copy()

val_edge_index = torch.from_numpy(
    val_data["edge_index"]
).long().to(device)

del val_data

print("Validation nodes:", x_val.shape[0])
print("Validation edges:", val_edge_index.shape[1])


# ============================================================
# Load trained checkpoint
# ============================================================

model = GraphSAGE(
    num_features=x_train.shape[1]
).to(device)

model.load_state_dict(
    torch.load(
        CHECKPOINT,
        map_location=device,
        weights_only=True,
    )
)

model.eval()

print("GraphSAGE checkpoint loaded successfully.")


# ============================================================
# Inductive validation inference
# ============================================================

@torch.no_grad()
def get_validation_probabilities():

    # Training-node hidden representations.
    # Only the training graph is used here.
    train_h1 = model.conv1(
        x_train,
        train_edge_index,
    )

    train_h1 = F.relu(train_h1)

    # Validation nodes aggregate from training nodes only.
    val_h1 = model.conv1(
        (x_train, x_val),
        val_edge_index,
        size=(
            x_train.size(0),
            x_val.size(0),
        ),
    )

    val_h1 = F.relu(val_h1)

    # Second layer: training hidden states -> validation nodes.
    val_logits = model.conv2(
        (train_h1, val_h1),
        val_edge_index,
        size=(
            x_train.size(0),
            x_val.size(0),
        ),
    )

    probabilities = torch.softmax(
        val_logits,
        dim=1,
    )[:, 1].cpu().numpy()

    return probabilities


val_probabilities = get_validation_probabilities()

print("Validation inference completed.")
print("Validation attack prevalence:", y_val.mean())


# ============================================================
# Threshold sweep
# ============================================================

results = []

for threshold in THRESHOLDS:

    predictions = (
        val_probabilities >= threshold
    ).astype(np.int64)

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

    fpr = (
        fp / (fp + tn)
        if (fp + tn)
        else 0.0
    )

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


results_df = pd.DataFrame(results)


# ============================================================
# Select thresholds using validation only
# ============================================================

# Operating point 1: maximum validation F1.
best_f1_row = results_df.loc[
    results_df["f1"].idxmax()
]

# Operating point 2: maximum recall with FPR <= 1%.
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
# Save threshold sweep
# ============================================================

results_df.to_csv(
    OUTPUT_CSV,
    index=False,
)


# ============================================================
# Save selected thresholds
# ============================================================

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
# Display results
# ============================================================

print("\nGRAPHSAGE VALIDATION THRESHOLD CALIBRATION")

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


print("\nSaved threshold sweep:", OUTPUT_CSV)
print("Saved selected thresholds:", OUTPUT_JSON)
