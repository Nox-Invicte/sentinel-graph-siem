
from pathlib import Path
import json

import joblib
import numpy as np
import pandas as pd

from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler


SPLIT_DIR = Path("backend/data/processed/splits")
OUTPUT_DIR = Path("backend/data/processed/robust_model_ready")

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

with open(
    SPLIT_DIR / "feature_schema.json",
    encoding="utf-8",
) as f:
    schema = json.load(f)

FEATURES = schema["features"]
TARGET = schema["target"]


def load_partition(name):
    df = pd.read_csv(
        SPLIT_DIR / f"{name}.csv",
        low_memory=False,
    )

    X = df[FEATURES].copy()
    y = df[TARGET].to_numpy(dtype=np.int64)

    X = X.apply(pd.to_numeric, errors="coerce")
    X = X.replace([np.inf, -np.inf], np.nan)

    return X, y


X_train_df, y_train = load_partition("train")
X_val_df, y_val = load_partition("validation")
X_test_df, y_test = load_partition("test")

print("Raw feature shapes:")
print("Train:", X_train_df.shape)
print("Validation:", X_val_df.shape)
print("Test:", X_test_df.shape)


# --------------------------------------------------
# 1. Impute using TRAIN only
# --------------------------------------------------

imputer = SimpleImputer(
    strategy="median",
    keep_empty_features=True,
)

X_train = imputer.fit_transform(X_train_df)
X_val = imputer.transform(X_val_df)
X_test = imputer.transform(X_test_df)


# --------------------------------------------------
# 2. Log-transform non-negative features
# --------------------------------------------------

nonnegative_features = []

for index, feature in enumerate(FEATURES):
    if X_train[:, index].min() >= 0:
        nonnegative_features.append(feature)

        X_train[:, index] = np.log1p(X_train[:, index])
        X_val[:, index] = np.log1p(
            np.clip(X_val[:, index], 0, None)
        )
        X_test[:, index] = np.log1p(
            np.clip(X_test[:, index], 0, None)
        )

print(
    "\nLog-transformed non-negative features:",
    len(nonnegative_features),
)


# --------------------------------------------------
# 3. Training-derived quantile clipping
# --------------------------------------------------

lower_bounds = np.quantile(
    X_train,
    0.005,
    axis=0,
)

upper_bounds = np.quantile(
    X_train,
    0.995,
    axis=0,
)

X_train = np.clip(
    X_train,
    lower_bounds,
    upper_bounds,
)

X_val = np.clip(
    X_val,
    lower_bounds,
    upper_bounds,
)

X_test = np.clip(
    X_test,
    lower_bounds,
    upper_bounds,
)


# --------------------------------------------------
# 4. Standardize after clipping
# --------------------------------------------------

scaler = StandardScaler()

X_train = scaler.fit_transform(X_train)
X_val = scaler.transform(X_val)
X_test = scaler.transform(X_test)


# --------------------------------------------------
# 5. Validate and save
# --------------------------------------------------

arrays = {
    "X_train": X_train,
    "X_val": X_val,
    "X_test": X_test,
}

for name, array in arrays.items():
    if not np.isfinite(array).all():
        raise ValueError(f"{name} contains invalid values")

    print(
        f"{name}: shape={array.shape}, "
        f"min={array.min():.4f}, "
        f"max={array.max():.4f}"
    )

np.save(
    OUTPUT_DIR / "X_train.npy",
    X_train.astype("float32"),
)
np.save(OUTPUT_DIR / "y_train.npy", y_train)

np.save(
    OUTPUT_DIR / "X_val.npy",
    X_val.astype("float32"),
)
np.save(OUTPUT_DIR / "y_val.npy", y_val)

np.save(
    OUTPUT_DIR / "X_test.npy",
    X_test.astype("float32"),
)
np.save(OUTPUT_DIR / "y_test.npy", y_test)

joblib.dump(imputer, OUTPUT_DIR / "imputer.joblib")
joblib.dump(scaler, OUTPUT_DIR / "scaler.joblib")

with open(
    OUTPUT_DIR / "feature_names.json",
    "w",
    encoding="utf-8",
) as f:
    json.dump(FEATURES, f, indent=2)

with open(
    OUTPUT_DIR / "transform_config.json",
    "w",
    encoding="utf-8",
) as f:
    json.dump(
        {
            "log1p_features": nonnegative_features,
            "clip_lower_quantile": 0.005,
            "clip_upper_quantile": 0.995,
            "fitted_on": "train_only",
        },
        f,
        indent=2,
    )

np.save(OUTPUT_DIR / "clip_lower.npy", lower_bounds)
np.save(OUTPUT_DIR / "clip_upper.npy", upper_bounds)

print("\nROBUST FEATURE PREPARATION COMPLETE")
print("Output:", OUTPUT_DIR)
