
from pathlib import Path
import json

import joblib
import numpy as np
import pandas as pd

from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler


# --------------------------------------------------
# Paths
# --------------------------------------------------

SPLIT_DIR = Path("backend/data/processed/splits")
OUTPUT_DIR = Path("backend/data/processed/model_ready")

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


# --------------------------------------------------
# Load feature schema
# --------------------------------------------------

with open(
    SPLIT_DIR / "feature_schema.json",
    "r",
    encoding="utf-8",
) as f:
    schema = json.load(f)

FEATURES = schema["features"]
TARGET = schema["target"]


# --------------------------------------------------
# Load partitions
# --------------------------------------------------

train_df = pd.read_csv(
    SPLIT_DIR / "train.csv",
    low_memory=False,
)

val_df = pd.read_csv(
    SPLIT_DIR / "validation.csv",
    low_memory=False,
)

test_df = pd.read_csv(
    SPLIT_DIR / "test.csv",
    low_memory=False,
)


def extract_xy(df, name):
    missing = [
        col for col in FEATURES
        if col not in df.columns
    ]

    if missing:
        raise ValueError(
            f"{name} missing features: {missing}"
        )

    X = df[FEATURES].copy()
    y = df[TARGET].to_numpy(dtype=np.int64)

    # Transform port as a non-negative magnitude.
    # This is a baseline representation, not a learned port embedding.
    if "Destination Port" in X.columns:
        X["Destination Port"] = np.log1p(
            X["Destination Port"].clip(lower=0)
        )

    # Ensure all model inputs are numeric.
    X = X.apply(
        pd.to_numeric,
        errors="coerce",
    )

    X = X.replace(
        [np.inf, -np.inf],
        np.nan,
    )

    print(
        f"{name}: X={X.shape}, "
        f"y={y.shape}, "
        f"missing={int(X.isna().sum().sum()):,}"
    )

    return X, y


X_train_df, y_train = extract_xy(train_df, "TRAIN")
X_val_df, y_val = extract_xy(val_df, "VALIDATION")
X_test_df, y_test = extract_xy(test_df, "TEST")


# --------------------------------------------------
# Fit preprocessing on TRAIN only
# --------------------------------------------------

imputer = SimpleImputer(
    strategy="median",
    keep_empty_features=True,
)

scaler = StandardScaler()


X_train_imputed = imputer.fit_transform(X_train_df)

X_val_imputed = imputer.transform(X_val_df)
X_test_imputed = imputer.transform(X_test_df)


X_train = scaler.fit_transform(X_train_imputed)

X_val = scaler.transform(X_val_imputed)
X_test = scaler.transform(X_test_imputed)


# --------------------------------------------------
# Validate arrays
# --------------------------------------------------

for name, array in [
    ("X_train", X_train),
    ("X_val", X_val),
    ("X_test", X_test),
]:
    if not np.isfinite(array).all():
        raise ValueError(
            f"{name} contains NaN or infinite values"
        )

    print(
        f"{name}: shape={array.shape}, "
        f"min={array.min():.4f}, "
        f"max={array.max():.4f}"
    )


# --------------------------------------------------
# Save model-ready arrays
# --------------------------------------------------

np.save(OUTPUT_DIR / "X_train.npy", X_train.astype("float32"))
np.save(OUTPUT_DIR / "y_train.npy", y_train)

np.save(OUTPUT_DIR / "X_val.npy", X_val.astype("float32"))
np.save(OUTPUT_DIR / "y_val.npy", y_val)

np.save(OUTPUT_DIR / "X_test.npy", X_test.astype("float32"))
np.save(OUTPUT_DIR / "y_test.npy", y_test)


# --------------------------------------------------
# Save preprocessing artifacts
# --------------------------------------------------

joblib.dump(
    imputer,
    OUTPUT_DIR / "imputer.joblib",
)

joblib.dump(
    scaler,
    OUTPUT_DIR / "scaler.joblib",
)

with open(
    OUTPUT_DIR / "feature_names.json",
    "w",
    encoding="utf-8",
) as f:
    json.dump(FEATURES, f, indent=2)


print("\nMODEL DATA PREPARATION COMPLETE")
print("Output directory:", OUTPUT_DIR)
print("Feature count:", len(FEATURES))
