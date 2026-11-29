from pathlib import Path
from itertools import combinations

import pandas as pd

DATA_DIR = Path("backend/data/raw/cicids2017")
CHUNK_SIZE = 100_000

files = sorted(DATA_DIR.glob("*.csv"))

global_min = {}
global_max = {}
duplicate_candidates = None

for file in files:
    print(f"\nChecking: {file.name}")

    for chunk in pd.read_csv(
        file,
        chunksize=CHUNK_SIZE,
        low_memory=False
    ):
        chunk.columns = chunk.columns.str.strip()

        features = chunk.drop(columns=["Label"], errors="ignore")

        # Verify exact duplicate columns across the entire dataset
        if duplicate_candidates is None:
            duplicate_candidates = {
                (a, b)
                for a, b in combinations(features.columns, 2)
                if features[a].equals(features[b])
            }
        else:
            duplicate_candidates = {
                (a, b)
                for a, b in duplicate_candidates
                if features[a].equals(features[b])
            }

        # Track global numeric minimum and maximum
        for col in features.columns:
            values = pd.to_numeric(
                features[col],
                errors="coerce"
            )

            values = values.replace(
                [float("inf"), float("-inf")],
                float("nan")
            ).dropna()

            if values.empty:
                continue

            chunk_min = values.min()
            chunk_max = values.max()

            if col not in global_min:
                global_min[col] = chunk_min
                global_max[col] = chunk_max
            else:
                global_min[col] = min(global_min[col], chunk_min)
                global_max[col] = max(global_max[col], chunk_max)

print("\n" + "=" * 65)
print("GLOBAL FEATURE REDUNDANCY AUDIT")
print("=" * 65)

constant_columns = [
    col
    for col in global_min
    if global_min[col] == global_max[col]
]

print("\nGlobally constant columns:")
print(constant_columns)

print("\nColumns identical across the full dataset:")
if duplicate_candidates:
    for a, b in sorted(duplicate_candidates):
        print(f"  {a} == {b}")
else:
    print("  None found")
