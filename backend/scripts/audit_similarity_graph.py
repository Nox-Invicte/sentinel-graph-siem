
from pathlib import Path
import json

import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components


ROOT = Path(__file__).resolve().parents[2]
GRAPH_DIR = ROOT / "backend" / "data" / "processed" / "graph_pilot"

graph = np.load(GRAPH_DIR / "pilot_graph.npz")

X = graph["x"]
y = graph["y"]
edge_index = graph["edge_index"]

num_nodes = len(y)

src = edge_index[0]
dst = edge_index[1]

# Each undirected edge appears twice.
# Keep one direction only for edge-level statistics.
mask = src < dst
src_undirected = src[mask]
dst_undirected = dst[mask]

num_edges = len(src_undirected)

# --------------------------------------------------
# Label homophily
# --------------------------------------------------

same_label = y[src_undirected] == y[dst_undirected]

homophily = float(same_label.mean())

benign_benign = np.sum(
    (y[src_undirected] == 0) & (y[dst_undirected] == 0)
)

attack_attack = np.sum(
    (y[src_undirected] == 1) & (y[dst_undirected] == 1)
)

benign_attack = np.sum(
    y[src_undirected] != y[dst_undirected]
)

# --------------------------------------------------
# Degree and hub analysis
# --------------------------------------------------

degree = np.bincount(src, minlength=num_nodes)

top_hub_indices = np.argsort(degree)[-10:][::-1]

top_hubs = []

for idx in top_hub_indices:
    top_hubs.append({
        "node_index": int(idx),
        "degree": int(degree[idx]),
        "label": int(y[idx]),
    })

# --------------------------------------------------
# Class-specific degree
# --------------------------------------------------

class_degree = {}

for class_id in [0, 1]:
    values = degree[y == class_id]

    class_degree[str(class_id)] = {
        "count": int(len(values)),
        "mean_degree": float(values.mean()),
        "median_degree": float(np.median(values)),
        "max_degree": int(values.max()),
    }

# --------------------------------------------------
# Connected component class distribution
# --------------------------------------------------

adjacency = coo_matrix(
    (
        np.ones(len(src), dtype=np.int8),
        (src, dst),
    ),
    shape=(num_nodes, num_nodes),
).tocsr()

component_count, component_labels = connected_components(
    adjacency,
    directed=False,
)

component_sizes = np.bincount(component_labels)

largest_component_id = int(np.argmax(component_sizes))
largest_mask = component_labels == largest_component_id

largest_component_classes = {
    "benign": int(np.sum(y[largest_mask] == 0)),
    "attack": int(np.sum(y[largest_mask] == 1)),
}

# --------------------------------------------------
# Results
# --------------------------------------------------

results = {
    "nodes": int(num_nodes),
    "undirected_edges": int(num_edges),
    "label_homophily": homophily,
    "edge_label_counts": {
        "benign_benign": int(benign_benign),
        "attack_attack": int(attack_attack),
        "benign_attack": int(benign_attack),
    },
    "class_degree_stats": class_degree,
    "top_10_hubs": top_hubs,
    "connected_components": int(component_count),
    "largest_component_size": int(component_sizes.max()),
    "largest_component_class_counts": largest_component_classes,
}

with open(GRAPH_DIR / "graph_audit.json", "w") as f:
    json.dump(results, f, indent=2)

print("\nGRAPH QUALITY AUDIT")
print(json.dumps(results, indent=2))
