
from pathlib import Path
from collections import Counter

import numpy as np
import pandas as pd

DATA_DIR = Path("backend/data/raw/cicids2017")
CHUNK_SIZE = 100_000

files = sorted(DATA_DIR.glob("*.csv"))

if not files:
    raise FileNotFoundError(f"No CSV files found in {DATA_DIR}")

total_rows = 0
total_labels = Counter()
total_missing_labels = 0
total_infinite_values = 0
total_missing_values = 0
total_invalid_numeric = 0

print(f"Dataset files: {len(files)}")
print(f"Chunk size: {CHUNK_SIZE:,}\n")

for file in files:
    print("=" * 70)
    print(f"FILE: {file.name}")

    file_rows = 0
    file_labels = Counter()
    file_missing = 0
    file_infinite = 0
    file_invalid = 0

    for chunk in pd.read_csv(
        file,
        chunksize=CHUNK_SIZE,
        low_memory=False,
    ):
        # Normalize column names: remove leading/trailing whitespace
        chunk.columns = chunk.columns.str.strip()

        if "Label" not in chunk.columns:
            raise ValueError(f"Label column missing in {file.name}")

        labels = chunk["Label"].astype("string").str.strip()
        file_labels.update(labels.dropna().value_counts().to_dict())

        missing_labels = labels.isna() | labels.eq("")
        file_missing += int(missing_labels.sum())

        features = chunk.drop(columns=["Label"])

        # Convert feature columns to numeric for quality checks
        numeric = features.apply(pd.to_numeric, errors="coerce")

        # Count missing values, including values that failed conversion
        file_missing += int(numeric.isna().sum().sum())

        # Count malformed non-numeric values separately
        file_invalid += int(
            (numeric.isna() & features.notna()).sum().sum()
        )

        # Count positive and negative infinity
        file_infinite += int(np.isinf(numeric.to_numpy()).sum())

        file_rows += len(chunk)

    total_rows += file_rows
    total_labels.update(file_labels)
    total_missing_labels += file_missing
    total_infinite_values += file_infinite
    total_invalid_numeric += file_invalid

    print(f"Rows: {file_rows:,}")
    print("Labels:")
    for label, count in file_labels.most_common():
        print(f"  {label}: {count:,}")

    print(f"Missing values: {file_missing:,}")
    print(f"Infinite values: {file_infinite:,}")
    print(f"Invalid numeric values: {file_invalid:,}")

print("\n" + "=" * 70)
print("OVERALL DATASET SUMMARY")
print(f"Total rows: {total_rows:,}")
print(f"Total missing values: {total_missing_labels:,}")
print(f"Total infinite values: {total_infinite_values:,}")
print(f"Total invalid numeric values: {total_invalid_numeric:,}")

print("\nOverall class distribution:")
for label, count in total_labels.most_common():
    percentage = count / total_rows * 100
    print(f"  {label}: {count:,} ({percentage:.4f}%)")
