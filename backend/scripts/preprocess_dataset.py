
from pathlib import Path

import numpy as np
import pandas as pd


# --------------------------------------------------
# Configuration
# --------------------------------------------------

DATA_DIR = Path("backend/data/raw/cicids2017")
OUTPUT_DIR = Path("backend/data/processed")

OUTPUT_FILE = OUTPUT_DIR / "cicids2017_binary_pilot.csv"

CHUNK_SIZE = 100_000
MAX_PER_LABEL_PER_FILE = 15_000
RANDOM_SEED = 42


# --------------------------------------------------
# Verified feature removals
# --------------------------------------------------

CONSTANT_COLUMNS = [
    "Bwd PSH Flags",
    "Bwd URG Flags",
    "Fwd Avg Bytes/Bulk",
    "Fwd Avg Packets/Bulk",
    "Fwd Avg Bulk Rate",
    "Bwd Avg Bytes/Bulk",
    "Bwd Avg Packets/Bulk",
    "Bwd Avg Bulk Rate",
]

REDUNDANT_COLUMNS = [
    "Fwd Header Length.1",
    "Fwd PSH Flags",
    "Fwd URG Flags",
    "Subflow Bwd Packets",
    "Subflow Fwd Packets",
]

DROP_COLUMNS = CONSTANT_COLUMNS + REDUNDANT_COLUMNS


# --------------------------------------------------
# Validation
# --------------------------------------------------

if not DATA_DIR.exists():
    raise FileNotFoundError(f"Dataset directory not found: {DATA_DIR}")

files = sorted(DATA_DIR.glob("*.csv"))

if not files:
    raise FileNotFoundError(f"No CSV files found in {DATA_DIR}")

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


# --------------------------------------------------
# Sampling
# --------------------------------------------------

rng = np.random.default_rng(RANDOM_SEED)

all_file_samples = []

print(f"Dataset files: {len(files)}")
print(f"Chunk size: {CHUNK_SIZE:,}")
print(f"Per-label/file sample cap: {MAX_PER_LABEL_PER_FILE:,}")


for file in files:
    print(f"\nProcessing: {file.name}")

    # Each original label gets its own reservoir.
    reservoirs = {}

    for chunk in pd.read_csv(
        file,
        chunksize=CHUNK_SIZE,
        low_memory=False,
    ):
        chunk.columns = chunk.columns.str.strip()

        if "Label" not in chunk.columns:
            raise ValueError(f"Label column missing in {file.name}")

        original_labels = chunk["Label"].astype(str).str.strip()

        # Remove verified redundant features.
        chunk = chunk.drop(
            columns=DROP_COLUMNS,
            errors="ignore",
        )

        # Convert feature columns to numeric.
        feature_columns = [
            col for col in chunk.columns
            if col != "Label"
        ]

        for col in feature_columns:
            chunk[col] = pd.to_numeric(
                chunk[col],
                errors="coerce",
            )

        # Replace infinities with NaN.
        chunk[feature_columns] = chunk[
            feature_columns
        ].replace(
            [np.inf, -np.inf],
            np.nan,
        )

        # Binary target:
        # BENIGN = 0
        # Any attack = 1
        chunk["Binary_Label"] = (
            original_labels != "BENIGN"
        ).astype("int8")

        chunk["Original_Label"] = original_labels
        chunk["Source_File"] = file.stem

        # Random priority sampling:
        # Keeps a reproducible uniform sample per label.
        priorities = rng.random(len(chunk))
        chunk["_priority"] = priorities

        for label in original_labels.unique():
            candidates = chunk[
                original_labels == label
            ].copy()

            existing = reservoirs.get(label)

            if existing is not None:
                candidates = pd.concat(
                    [existing, candidates],
                    ignore_index=True,
                )

            reservoirs[label] = (
                candidates
                .nsmallest(
                    MAX_PER_LABEL_PER_FILE,
                    "_priority",
                )
                .reset_index(drop=True)
            )

    # Combine the sampled labels for this file.
    file_sample = pd.concat(
        reservoirs.values(),
        ignore_index=True,
    )

    file_sample = file_sample.drop(
        columns=["_priority"],
        errors="ignore",
    )

    print(f"Sampled rows: {len(file_sample):,}")
    print("Original label distribution:")

    print(
        file_sample["Original_Label"]
        .value_counts()
        .to_string()
    )

    all_file_samples.append(file_sample)


# --------------------------------------------------
# Combine and save
# --------------------------------------------------

dataset = pd.concat(
    all_file_samples,
    ignore_index=True,
)

# Deterministic shuffle.
dataset = dataset.sample(
    frac=1,
    random_state=RANDOM_SEED,
).reset_index(drop=True)

dataset.to_csv(
    OUTPUT_FILE,
    index=False,
)

print("\n" + "=" * 65)
print("PREPROCESSING COMPLETE")
print("=" * 65)

print(f"Output: {OUTPUT_FILE}")
print(f"Total pilot rows: {len(dataset):,}")
print(f"Feature columns: {len(dataset.columns) - 3}")

print("\nBinary distribution:")
print(
    dataset["Binary_Label"]
    .map({0: "BENIGN", 1: "ATTACK"})
    .value_counts()
    .to_string()
)

print("\nOriginal class distribution:")
print(
    dataset["Original_Label"]
    .value_counts()
    .to_string()
)

print("\nRows by source file:")
print(
    dataset["Source_File"]
    .value_counts()
    .to_string()
)

print("\nMissing feature values:")
print(
    dataset.drop(
        columns=[
            "Binary_Label",
            "Original_Label",
            "Source_File",
        ]
    ).isna().sum().sum()
)
