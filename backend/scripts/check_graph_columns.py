from pathlib import Path
import pandas as pd

DATA_DIR = Path("backend/data/raw/cicids2017")

for file in sorted(DATA_DIR.glob("*.csv")):
    print(f"\n{'=' * 70}")
    print(file.name)

    df = pd.read_csv(file, nrows=5, low_memory=False)
    df.columns = df.columns.str.strip()

    print(f"Columns: {len(df.columns)}")

    candidates = [
        col for col in df.columns
        if any(
            keyword in col.lower()
            for keyword in [
                "ip",
                "source",
                "destination",
                "src",
                "dst",
                "time",
                "timestamp",
                "port"
            ]
        )
    ]

    print("Potential graph-related columns:")
    for col in candidates:
        print(f"  - {col}")

    print("Label column:", "Label" in df.columns)
