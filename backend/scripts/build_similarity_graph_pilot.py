
from pathlib import Path
import json

import numpy as np
import pandas as pd
from sklearn.neighbors import NearestNeighbors
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components


# --------------------------------------------------
# Paths and configuration
# --------------------------------------------------

ROOT = Path(__file__).resolve().parents[2]

DATA_DIR = ROOT / "backend" / "data" / "processed"
FEATURE_DIR = DATA_DIR / "robust_model_ready"
SPLIT_DIR = DATA_DIR / "splits"

OUTPUT_DIR = DATA_DIR / "graph_pilot"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

PILOT_NODES = 12_000
K_NEIGHBORS = 10
RANDOM_SEED = 42
QUERY_BATCH_SIZE = 512


# --------------------------------------------------
# Load prepared features and training labels
# --------------------------------------------------

X_train = np.load(FEATURE_DIR / "X_train.npy")

train_df = pd.read_csv(SPLIT_DIR / "train.csv")
y_train = train_df["Binary_Label"].to_numpy(dtype=np.int64)

if len(X_train) != len(y_train):
    raise ValueError(
        f"Feature/label mismatch: {len(X_train)} vs {len(y_train)}"
    )

if not np.isfinite(X_train).all():
    raise ValueError("Training features contain NaN or infinity.")

print("Training data:", X_train.shape)
print("Training labels:", np.bincount(y_train))


# --------------------------------------------------
# Stratified pilot sampling
# --------------------------------------------------

rng = np.random.default_rng(RANDOM_SEED)

classes = np.unique(y_train)
if len(classes) != 2:
    raise ValueError(f"Expected binary labels, found: {classes}")

nodes_per_class = PILOT_NODES // len(classes)

selected_indices = []

for class_id in classes:
    class_indices = np.flatnonzero(y_train == class_id)

    selected = rng.choice(
        class_indices,
        size=nodes_per_class,
        replace=False,
    )

    selected_indices.extend(selected.tolist())

selected_indices = np.array(
    selected_indices,
    dtype=np.int64,
)

rng.shuffle(selected_indices)

X = X_train[selected_indices].astype(np.float32)
y = y_train[selected_indices]

print("Pilot nodes:", len(X))
print("Pilot class counts:", np.bincount(y))


# --------------------------------------------------
# Build k-nearest-neighbor graph
# --------------------------------------------------

print(f"Fitting nearest-neighbor search: k={K_NEIGHBORS}")

knn = NearestNeighbors(
    n_neighbors=K_NEIGHBORS + 1,
    metric="euclidean",
    algorithm="brute",
    n_jobs=-1,
)

knn.fit(X)

directed_edges = []

for start in range(0, len(X), QUERY_BATCH_SIZE):
    end = min(start + QUERY_BATCH_SIZE, len(X))

    distances, neighbors = knn.kneighbors(
        X[start:end],
        return_distance=True,
    )

    for local_row in range(end - start):
        source = start + local_row

        valid_neighbors = neighbors[local_row]
        valid_distances = distances[local_row]

        # Remove the node itself, then keep exactly k neighbors.
        mask = valid_neighbors != source

        valid_neighbors = valid_neighbors[mask][:K_NEIGHBORS]
        valid_distances = valid_distances[mask][:K_NEIGHBORS]

        for target, distance in zip(
            valid_neighbors,
            valid_distances,
        ):
            directed_edges.append(
                (source, int(target), float(distance))
            )

    print(f"Processed nodes: {end}/{len(X)}")


# --------------------------------------------------
# Make edges undirected and remove duplicates
# --------------------------------------------------

edge_dict = {}

for source, target, distance in directed_edges:
    if source == target:
        continue

    key = (min(source, target), max(source, target))

    # Keep the smallest distance if an edge appears twice.
    if key not in edge_dict or distance < edge_dict[key]:
        edge_dict[key] = distance

edge_pairs = np.array(
    list(edge_dict.keys()),
    dtype=np.int64,
)

edge_distances = np.array(
    list(edge_dict.values()),
    dtype=np.float32,
)

if len(edge_pairs) == 0:
    raise RuntimeError("Graph construction produced no edges.")

# Add both directions for every undirected edge.
edge_index = np.concatenate(
    [
        edge_pairs.T,
        edge_pairs[:, ::-1].T,
    ],
    axis=1,
)

edge_distance = np.concatenate(
    [
        edge_distances,
        edge_distances,
    ],
)

# Sort edges by source node for consistent storage.
order = np.lexsort((edge_index[1], edge_index[0]))

edge_index = edge_index[:, order]
edge_distance = edge_distance[order]


# --------------------------------------------------
# Graph statistics
# --------------------------------------------------

num_nodes = len(X)
num_edges = edge_index.shape[1]

degree = np.bincount(
    edge_index[0],
    minlength=num_nodes,
)

adjacency = coo_matrix(
    (
        np.ones(num_edges, dtype=np.int8),
        (edge_index[0], edge_index[1]),
    ),
    shape=(num_nodes, num_nodes),
).tocsr()

component_count, component_labels = connected_components(
    adjacency,
    directed=False,
)

component_sizes = np.bincount(component_labels)

largest_component_size = int(component_sizes.max())

stats = {
    "num_nodes": int(num_nodes),
    "num_directed_edges": int(num_edges),
    "num_undirected_edges": int(len(edge_pairs)),
    "k_neighbors": K_NEIGHBORS,
    "feature_count": int(X.shape[1]),
    "class_counts": {
        str(class_id): int(count)
        for class_id, count in zip(
            *np.unique(y, return_counts=True)
        )
    },
    "degree_min": int(degree.min()),
    "degree_max": int(degree.max()),
    "degree_mean": float(degree.mean()),
    "degree_median": float(np.median(degree)),
    "isolated_nodes": int(np.sum(degree == 0)),
    "connected_components": int(component_count),
    "largest_component_size": largest_component_size,
    "largest_component_fraction": float(
        largest_component_size / num_nodes
    ),
    "mean_edge_distance": float(edge_distance.mean()),
    "median_edge_distance": float(np.median(edge_distance)),
}


# --------------------------------------------------
# Save graph artifacts
# --------------------------------------------------

np.savez_compressed(
    OUTPUT_DIR / "pilot_graph.npz",
    x=X,
    y=y,
    edge_index=edge_index,
    edge_distance=edge_distance,
    original_train_indices=selected_indices,
)

with open(OUTPUT_DIR / "graph_stats.json", "w") as file:
    json.dump(stats, file, indent=2)

print("\nGRAPH PILOT COMPLETE")
print("Output:", OUTPUT_DIR)
print(json.dumps(stats, indent=2))
