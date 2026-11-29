
from pathlib import Path
import json

import numpy as np
import pandas as pd
from pynndescent import NNDescent


# --------------------------------------------------
# Configuration
# --------------------------------------------------

ROOT = Path(__file__).resolve().parents[2]

DATA_DIR = ROOT / "backend" / "data" / "processed"
FEATURE_DIR = DATA_DIR / "robust_model_ready"
SPLIT_DIR = DATA_DIR / "splits"

OUTPUT_DIR = DATA_DIR / "graph_train"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

K = 10
SEED = 42


# --------------------------------------------------
# Load training data
# --------------------------------------------------

X = np.load(FEATURE_DIR / "X_train.npy").astype(np.float32)

train_df = pd.read_csv(SPLIT_DIR / "train.csv")
y = train_df["Binary_Label"].to_numpy(dtype=np.int64)

if len(X) != len(y):
    raise ValueError("Feature and label counts do not match.")

if not np.isfinite(X).all():
    raise ValueError("Features contain NaN or infinity.")

num_nodes = len(X)

print("Training nodes:", num_nodes)
print("Feature count:", X.shape[1])
print("Class counts:", np.bincount(y))


# --------------------------------------------------
# Approximate nearest-neighbor search
# --------------------------------------------------

print(f"\nBuilding approximate kNN index (k={K})...")

index = NNDescent(
    X,
    n_neighbors=K + 1,
    metric="euclidean",
    random_state=SEED,
    n_jobs=-1,
    low_memory=True,
)

neighbors, distances = index.neighbor_graph

print("Neighbor search complete.")


# --------------------------------------------------
# Build union-kNN edges
# --------------------------------------------------

# Store each undirected pair once, retaining the
# smallest observed distance for that pair.
edge_dict = {}

for source in range(num_nodes):
    valid_count = 0

    for target, distance in zip(
        neighbors[source],
        distances[source],
    ):
        target = int(target)

        if target == source:
            continue

        if target < 0 or target >= num_nodes:
            continue

        key = (min(source, target), max(source, target))

        if key not in edge_dict or distance < edge_dict[key]:
            edge_dict[key] = float(distance)

        valid_count += 1

        if valid_count == K:
            break

    if (source + 1) % 10000 == 0:
        print(f"Processed nodes: {source + 1}/{num_nodes}")


# --------------------------------------------------
# Convert to bidirectional edge_index
# --------------------------------------------------

pairs = np.array(
    list(edge_dict.keys()),
    dtype=np.int64,
)

pair_distances = np.array(
    list(edge_dict.values()),
    dtype=np.float32,
)

if len(pairs) == 0:
    raise RuntimeError("No edges were generated.")

edge_index = np.concatenate(
    [
        pairs.T,
        pairs[:, ::-1].T,
    ],
    axis=1,
)

edge_distance = np.concatenate(
    [
        pair_distances,
        pair_distances,
    ],
)

order = np.lexsort((edge_index[1], edge_index[0]))

edge_index = edge_index[:, order]
edge_distance = edge_distance[order]


# --------------------------------------------------
# Statistics
# --------------------------------------------------

degree = np.bincount(
    edge_index[0],
    minlength=num_nodes,
)

stats = {
    "graph_type": "approximate_union_knn",
    "num_nodes": int(num_nodes),
    "num_directed_edges": int(edge_index.shape[1]),
    "num_undirected_edges": int(len(pairs)),
    "k_neighbors": K,
    "feature_count": int(X.shape[1]),
    "class_counts": {
        "benign": int(np.sum(y == 0)),
        "attack": int(np.sum(y == 1)),
    },
    "degree_min": int(degree.min()),
    "degree_max": int(degree.max()),
    "degree_mean": float(degree.mean()),
    "degree_median": float(np.median(degree)),
    "isolated_nodes": int(np.sum(degree == 0)),
    "mean_edge_distance": float(edge_distance.mean()),
    "median_edge_distance": float(np.median(edge_distance)),
}


# --------------------------------------------------
# Save graph artifacts
# --------------------------------------------------

np.savez_compressed(
    OUTPUT_DIR / "train_graph.npz",
    x=X,
    y=y,
    edge_index=edge_index,
    edge_distance=edge_distance,
)

with open(OUTPUT_DIR / "train_graph_stats.json", "w") as f:
    json.dump(stats, f, indent=2)

print("\nFULL TRAIN GRAPH COMPLETE")
print("Output:", OUTPUT_DIR)
print(json.dumps(stats, indent=2))
