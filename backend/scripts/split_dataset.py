
from pathlib import Path
import json

import pandas as pd


INPUT_FILE = Path(
    "backend/data/processed/cicids2017_binary_pilot.csv"
)

OUTPUT_DIR = Path("backend/data/processed/splits")

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

dataset = pd.read_csv(INPUT_FILE, low_memory=False)

# Capture-day group split
SPLIT_MAP = {
    "Monday-WorkingHours.pcap_ISCX": "train",
    "Tuesday-WorkingHours.pcap_ISCX": "train",
    "Wednesday-workingHours.pcap_ISCX": "train",

    "Thursday-WorkingHours-Afternoon-Infilteration.pcap_ISCX": "validation",
    "Thursday-WorkingHours-Morning-WebAttacks.pcap_ISCX": "validation",

    "Friday-WorkingHours-Afternoon-DDos.pcap_ISCX": "test",
    "Friday-WorkingHours-Afternoon-PortScan.pcap_ISCX": "test",
    "Friday-WorkingHours-Morning.pcap_ISCX": "test",
}

dataset["Split"] = dataset["Source_File"].map(SPLIT_MAP)

if dataset["Split"].isna().any():
    unknown = dataset.loc[
        dataset["Split"].isna(),
        "Source_File"
    ].unique()

    raise ValueError(f"Unmapped source files: {unknown}")

# Save partitions. Keep metadata for auditing, but do not use
# metadata/labels as model features.
for split_name in ["train", "validation", "test"]:
    subset = dataset[dataset["Split"] == split_name].copy()

    output_path = OUTPUT_DIR / f"{split_name}.csv"
    subset.to_csv(output_path, index=False)

    print(f"\n{split_name.upper()}")
    print(f"Rows: {len(subset):,}")
    print("Binary labels:")
    print(
        subset["Binary_Label"]
        .map({0: "BENIGN", 1: "ATTACK"})
        .value_counts()
        .to_string()
    )

    print("\nOriginal attack labels:")
    print(
        subset["Original_Label"]
        .value_counts()
        .to_string()
    )

# Save feature schema without target or metadata fields.
excluded_columns = {
    "Label",
    "Original_Label",
    "Binary_Label",
    "Source_File",
    "Split",
}

feature_columns = [
    col for col in dataset.columns
    if col not in excluded_columns
]

schema = {
    "features": feature_columns,
    "target": "Binary_Label",
    "label_mapping": {
        "BENIGN": 0,
        "ATTACK": 1,
    },
    "split_strategy": "capture_day_scenario_holdout",
}

schema_path = OUTPUT_DIR / "feature_schema.json"

with open(schema_path, "w", encoding="utf-8") as f:
    json.dump(schema, f, indent=2)

print("\nFeature count:", len(feature_columns))
print("Schema saved:", schema_path)
print("Split files saved:", OUTPUT_DIR)
