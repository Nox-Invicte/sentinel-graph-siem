
from pathlib import Path

import numpy as np
import pandas as pd
import json

DATA_DIR = Path("backend/data/processed/model_ready")

X_train = np.load(DATA_DIR / "X_train.npy")
X_val = np.load(DATA_DIR / "X_val.npy")
X_test = np.load(DATA_DIR / "X_test.npy")

with open(DATA_DIR / "feature_names.json", encoding="utf-8") as f:
    features = json.load(f)

train_abs_max = np.max(np.abs(X_train), axis=0)
train_abs_mean = np.mean(np.abs(X_train), axis=0)

train_min = np.min(X_train, axis=0)
train_max = np.max(X_train, axis=0)

val_abs_max = np.max(np.abs(X_val), axis=0)
test_abs_max = np.max(np.abs(X_test), axis=0)

train_extreme_count = np.sum(np.abs(X_train) > 10, axis=0)
val_extreme_count = np.sum(np.abs(X_val) > 10, axis=0)
test_extreme_count = np.sum(np.abs(X_test) > 10, axis=0)

report = pd.DataFrame({
    "feature": features,
    "train_abs_max": train_abs_max,
    "train_abs_mean": train_abs_mean,
    "train_min": train_min,
    "train_max": train_max,
    "val_abs_max": val_abs_max,
    "test_abs_max": test_abs_max,
    "train_abs_gt_10": train_extreme_count,
    "val_abs_gt_10": val_extreme_count,
    "test_abs_gt_10": test_extreme_count,
})

print("\nTop 15 features by maximum absolute train value:")
print(
    report.sort_values(
        "train_abs_max",
        ascending=False,
    ).head(15).to_string(index=False)
)

print("\nTop 15 features by validation extreme values:")
print(
    report.sort_values(
        "val_abs_max",
        ascending=False,
    ).head(15).to_string(index=False)
)

print("\nTop 15 features by test extreme values:")
print(
    report.sort_values(
        "test_abs_max",
        ascending=False,
    ).head(15).to_string(index=False)
)

print("\nFeatures with values |z| > 10:")
print(
    report[
        [
            "feature",
            "train_abs_gt_10",
            "val_abs_gt_10",
            "test_abs_gt_10",
        ]
    ].to_string(index=False)
)
