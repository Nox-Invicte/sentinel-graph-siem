
from pathlib import Path
import numpy as np

GRAPH_DIR = Path("backend/data/processed/graph_eval")

for path in sorted(GRAPH_DIR.glob("*.npz")):
    print(f"\n{'=' * 60}")
    print(f"File: {path.name}")

    data = np.load(path, allow_pickle=False)

    for key in data.files:
        array = data[key]

        print(
            f"{key:25s} "
            f"shape={array.shape}, "
            f"dtype={array.dtype}"
        )

        if key.lower() in {"edge_index", "edges"}:
            print("  First 5 edges:")
            print(array[..., :5] if array.ndim > 1 else array[:5])
