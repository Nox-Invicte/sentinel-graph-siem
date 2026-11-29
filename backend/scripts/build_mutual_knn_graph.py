
from pathlib import Path
import json

import numpy as np
from sklearn.neighbors import NearestNeighbors
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import connected_components


# --------------------------------------------------
# Configuration
# --------------------------------------------------

ROOT = Path(__file__).resolve().parents[2]

GRAPH_DIR = ROOT / "backend" / "data" / "processed" / "graph_pilot"
OUTPUT_DIR = ROOT / "backend" / "data" / "processed" / "graph_mutual"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

K_NEIGHBORS = 10
BATCH_SIZE = 512


# --------------------------------------------------
# Load the exact same pilot nodes
# --------------------------------------------------

pilot = np.load(GRAPH_DIR / "pilot_graph.npz")

X = pilot["x"].astype(np.float32)
y = pilot["y"]
original_indices = pilot["original_train_indices"]

num_nodes = len(X)

print("Nodes:", num_nodes)
print("Features:", X.shape[1])
print("Class counts:", np.bincount(y))


# --------------------------------------------------
# Compute directed kNN selections
# --------------------------------------------------

knn = NearestNeighbors(
    n_neighbors=K_NEIGHBORS + 1,
    metric="euclidean",
    algorithm="brute",
    n_jobs=-1,
)

knn.fit(X)

rows = []
cols = []
distances_by_pair = {}

for start in range(0, num_nodes, BATCH_SIZE):
    end = min(start + BATCH_SIZE, num_nodes)

    distances, neighbors = knn.kneighbors(
        X[start:end],
        return_distance=True,
    )

    for local_row in range(end - start):
        source = start + local_row

        for target, distance in zip(
            neighbors[local_row],
            distances[local_row],
        ):
            target = int(target)

            if target == source:
                continue

            rows.append(source)
            cols.append(target)

            distances_by_pair[(source, target)] = float(distance)

    print(f"Processed nodes: {end}/{num_nodes}")


# --------------------------------------------------
# Directed adjacency
# --------------------------------------------------

directed = csr_matrix(
    (
        np.ones(len(rows), dtype=np.int8),
        (rows, cols),
    ),
    shape=(num_nodes, num_nodes),
)

directed.data[:] = 1

# Mutual edge exists only if:
# A selected B AND B selected A.
mutual = directed.multiply(directed.T).tocsr()
mutual.setdiag(0)
mutual.eliminate_zeros()

# Ensure binary adjacency.
mutual.data[:] = 1

# --------------------------------------------------
# Convert to edge_index
# --------------------------------------------------

src, dst = mutual.nonzero()

edge_index = np.vstack(
    [
        src.astype(np.int64),
        dst.astype(np.int64),
    ]
)

# Store distance for each retained directed edge.
edge_distance = np.array(
    [
        distances_by_pair[(int(s), int(d))]
        for s, d in zip(src, dst)
    ],
    dtype=np.float32,
)

# Sort consistently.
order = np.lexsort((edge_index[1], edge_index[0]))

edge_index = edge_index[:, order]
edge_distance = edge_distance[order]


# --------------------------------------------------
# Graph statistics
# --------------------------------------------------

degree = np.bincount(
    edge_index[0],
    minlength=num_nodes,
)

component_count, component_labels = connected_components(
    mutual,
    directed=False,
)

component_sizes = np.bincount(component_labels)

largest_component_id = int(np.argmax(component_sizes))
largest_mask = component_labels == largest_component_id

# Count undirected edges once.
undirected_mask = edge_index[0] < edge_index[1]

u = edge_index[0, undirected_mask]
v = edge_index[1, undirected_mask]

same_label = y[u] == y[v]

stats = {
    "graph_type": "mutual_knn",
    "num_nodes": int(num_nodes),
    "num_directed_edges": int(edge_index.shape[1]),
    "num_undirected_edges": int(len(u)),
    "k_neighbors": K_NEIGHBORS,
    "feature_count": int(X.shape[1]),
    "degree_min": int(degree.min()),
    "degree_max": int(degree.max()),
    "degree_mean": float(degree.mean()),
    "degree_median": float(np.median(degree)),
    "isolated_nodes": int(np.sum(degree == 0)),
    "connected_components": int(component_count),
    "largest_component_size": int(component_sizes.max()),
    "largest_component_fraction": float(
        component_sizes.max() / num_nodes
    ),
    "label_homophily": float(same_label.mean())
    if len(same_label) else None,
    "largest_component_class_counts": {
        "benign": int(np.sum(y[largest_mask] == 0)),
        "attack": int(np.sum(y[largest_mask] == 1)),
    },
    "top_10_hubs": [
        {
            "node_index": int(idx),
            "degree": int(degree[idx]),
            "label": int(y[idx]),
        }
        for idx in np.argsort(degree)[-10:][::-1]
    ],
}


# --------------------------------------------------
# Save graph
# --------------------------------------------------

np.savez_compressed(
    OUTPUT_DIR / "mutual_graph.npz",
    x=X,
    y=y,
    edge_index=edge_index,
    edge_distance=edge_distance,
    original_train_indices=original_indices,
)

with open(OUTPUT_DIR / "mutual_graph_stats.json", "w") as f:
    json.dump(stats, f, indent=2)

print("\nMUTUAL KNN GRAPH COMPLETE")
print("Output:", OUTPUT_DIR)
print(json.dumps(stats, indent=2))
