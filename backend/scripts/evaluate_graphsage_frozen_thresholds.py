
from pathlib import Path
import json

import numpy as np
import torch
import torch.nn.functional as F

from torch_geometric.nn import SAGEConv
from sklearn.metrics import (
    average_precision_score,
    roc_auc_score,
    precision_score,
    recall_score,
    f1_score,
    accuracy_score,
    confusion_matrix,
)


# ============================================================
# Paths and configuration
# ============================================================

ROOT = Path("backend/data/processed")

GRAPH_PATH = ROOT / "graph_train" / "train_graph.npz"
TEST_PATH = ROOT / "graph_eval" / "test_neighbors.npz"

MODEL_DIR = ROOT / "models" / "graphsage_baseline"

CHECKPOINT = MODEL_DIR / "best_model.pt"
THRESHOLD_PATH = MODEL_DIR / "selected_thresholds.json"

OUTPUT_PATH = MODEL_DIR / "frozen_threshold_test_metrics.json"

HIDDEN_DIM = 64
DROPOUT = 0.3

device = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

print("Device:", device)


# ============================================================
# Load thresholds selected on validation
# ============================================================

with open(THRESHOLD_PATH, "r") as f:
    selected = json.load(f)

THRESHOLDS = {
    "validation_max_f1": selected["max_f1_threshold"],
    "validation_fpr_1_percent": selected[
        "fpr_constrained_threshold"
    ],
}

print("Frozen thresholds:", THRESHOLDS)


# ============================================================
# GraphSAGE architecture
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


# ============================================================
# Load test nodes and train-to-test edges
# ============================================================

test_data = np.load(TEST_PATH)

x_test = torch.from_numpy(
    test_data["x"]
).float().to(device)

y_test = test_data["y"].copy()

test_edge_index = torch.from_numpy(
    test_data["edge_index"]
).long().to(device)

del test_data

print("Training nodes:", x_train.shape[0])
print("Test nodes:", x_test.shape[0])
print("Test edges:", test_edge_index.shape[1])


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
# Inductive test inference
# ============================================================

@torch.no_grad()
def get_test_probabilities():

    # Training representations from training graph only.
    train_h1 = model.conv1(
        x_train,
        train_edge_index,
    )

    train_h1 = F.relu(train_h1)

    # Test nodes aggregate from training nodes only.
    test_h1 = model.conv1(
        (x_train, x_test),
        test_edge_index,
        size=(
            x_train.size(0),
            x_test.size(0),
        ),
    )

    test_h1 = F.relu(test_h1)

    # Second layer: training hidden states -> test nodes.
    test_logits = model.conv2(
        (train_h1, test_h1),
        test_edge_index,
        size=(
            x_train.size(0),
            x_test.size(0),
        ),
    )

    probabilities = torch.softmax(
        test_logits,
        dim=1,
    )[:, 1].cpu().numpy()

    return probabilities


probabilities = get_test_probabilities()

print("Test inference completed.")


# ============================================================
# Threshold-independent metrics
# ============================================================

results = {
    "split": "test",
    "thresholds_selected_on": "validation",
    "num_test_nodes": int(len(y_test)),
    "attack_prevalence": float(np.mean(y_test)),
    "pr_auc": float(
        average_precision_score(
            y_test,
            probabilities,
        )
    ),
    "roc_auc": float(
        roc_auc_score(
            y_test,
            probabilities,
        )
    ),
    "operating_points": {},
}


# ============================================================
# Evaluate frozen thresholds
# ============================================================

for name, threshold in THRESHOLDS.items():

    if threshold is None:
        continue

    predictions = (
        probabilities >= threshold
    ).astype(np.int64)

    tn, fp, fn, tp = confusion_matrix(
        y_test,
        predictions,
        labels=[0, 1],
    ).ravel()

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
            accuracy_score(
                y_test,
                predictions,
            )
        ),

        "false_positive_rate": float(fpr),
        "specificity": float(specificity),

        "confusion_matrix": [
            [int(tn), int(fp)],
            [int(fn), int(tp)],
        ],
    }


# ============================================================
# Save results
# ============================================================

with open(OUTPUT_PATH, "w") as f:
    json.dump(
        results,
        f,
        indent=2,
    )


print("\nGRAPHSAGE FROZEN-THRESHOLD TEST RESULTS")
print(json.dumps(results, indent=2))

print("\nSaved:", OUTPUT_PATH)

