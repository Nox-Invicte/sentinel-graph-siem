from pathlib import Path
from collections import Counter

import pandas as pd

DATA_DIR = Path("backend/data/raw/cicids2017")
CHUNK_SIZE = 100_000

port_counts = Counter()
port_missing = 0
total_rows = 0

duplicate_candidates = set()
constant_candidates = None

for file in sorted(DATA_DIR.glob("*.csv")):
    print(f"\nInspecting: {file.name}")

    for chunk in pd.read_csv(
        file,
        chunksize=CHUNK_SIZE,
        low_memory=False
    ):
        chunk.columns = chunk.columns.str.strip()

        total_rows += len(chunk)

        ports = pd.to_numeric(
            chunk["Destination Port"],
            errors="coerce"
        )

        port_missing += ports.isna().sum()
        port_counts.update(
            ports.dropna().astype(int).tolist()
        )

        # Check duplicate feature values in this chunk
        feature_columns = [
            col for col in chunk.columns
            if col != "Label"
        ]

        duplicated = chunk[feature_columns].T.duplicated()
        duplicate_candidates.update(
            chunk[feature_columns].columns[duplicated]
        )

        # Identify columns with only one value in this chunk
        current_constant = set(
            col for col in feature_columns
            if chunk[col].nunique(dropna=False) <= 1
        )

        if constant_candidates is None:
            constant_candidates = current_constant
        else:
            constant_candidates &= current_constant

print("\n" + "=" * 65)
print("GRAPH FEATURE AUDIT")
print("=" * 65)

print(f"Total rows: {total_rows:,}")
print(f"Unique destination ports: {len(port_counts):,}")
print(f"Missing/invalid destination ports: {port_missing:,}")

print("\nTop 20 destination ports:")
for port, count in port_counts.most_common(20):
    print(f"  Port {port}: {count:,} flows")

print("\nDuplicate-looking feature columns:")
print(sorted(duplicate_candidates))

print("\nPotential constant columns:")
print(sorted(constant_candidates or []))
