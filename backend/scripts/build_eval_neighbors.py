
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
TRAIN_GRAPH_DIR = DATA_DIR / "graph_train"

OUTPUT_DIR = DATA_DIR / "graph_eval"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

K = 10
SEED = 42
BATCH_SIZE = 1024


# --------------------------------------------------
# Load training graph features
# --------------------------------------------------

X_train = np.load(
    TRAIN_GRAPH_DIR / "train_graph.npz"
)["x"].astype(np.float32)

num_train = len(X_train)

print("Training nodes:", num_train)
print("Training feature dimensions:", X_train.shape[1])


# --------------------------------------------------
# Build nearest-neighbor index using training nodes
# --------------------------------------------------

print("\nBuilding training-only neighbor index...")

index = NNDescent(
    X_train,
    n_neighbors=K + 1,
    metric="euclidean",
    random_state=SEED,
    n_jobs=-1,
    low_memory=True,
)

print("Training neighbor index ready.")


# --------------------------------------------------
# Query validation and test nodes
# --------------------------------------------------

def build_split(split_name):
    print(f"\nProcessing {split_name}...")

    X_eval = np.load(
        FEATURE_DIR / f"X_{split_name}.npy"
    ).astype(np.float32)

    csv_name = "validation.csv" if split_name == "val" else "test.csv"

    split_df = pd.read_csv(SPLIT_DIR / csv_name)

    y_eval = split_df["Binary_Label"].to_numpy(
        dtype=np.int64
    )

    if len(X_eval) != len(y_eval):
        raise ValueError(
            f"{split_name}: feature/label mismatch"
        )

    if X_eval.shape[1] != X_train.shape[1]:
        raise ValueError(
            f"{split_name}: feature dimension mismatch"
        )

    if not np.isfinite(X_eval).all():
        raise ValueError(
            f"{split_name}: non-finite features"
        )

    neighbor_parts = []
    distance_parts = []
    eval_parts = []

    for start in range(0, len(X_eval), BATCH_SIZE):
        end = min(start + BATCH_SIZE, len(X_eval))

        neighbor_ids, distances = index.query(
            X_eval[start:end],
            k=K,
        )

        neighbor_parts.append(
            neighbor_ids.astype(np.int64)
        )

        distance_parts.append(
            distances.astype(np.float32)
        )

        eval_parts.append(
            np.arange(start, end, dtype=np.int64)
        )

        print(f"Queried nodes: {end}/{len(X_eval)}")

    neighbors = np.concatenate(neighbor_parts)
    distances = np.concatenate(distance_parts)
    eval_ids = np.concatenate(eval_parts)

    # PyG message direction:
    # training neighbor -> evaluation node.
    #
    # Row 0: training node ID
    # Row 1: local evaluation node ID
    eval_edge_index = np.vstack(
        [
            neighbors.reshape(-1),
            np.repeat(eval_ids, K),
        ]
    )

    eval_edge_distance = distances.reshape(-1)

    if eval_edge_index.shape[1] != len(X_eval) * K:
        raise RuntimeError("Unexpected evaluation edge count")

    if eval_edge_index[0].min() < 0:
        raise RuntimeError("Invalid training neighbor index")

    if eval_edge_index[0].max() >= num_train:
        raise RuntimeError("Neighbor index exceeds training graph")

    if eval_edge_index[1].min() < 0:
        raise RuntimeError("Invalid evaluation node index")

    if eval_edge_index[1].max() >= len(X_eval):
        raise RuntimeError("Evaluation node index out of range")

    output_path = OUTPUT_DIR / f"{split_name}_neighbors.npz"

    np.savez_compressed(
        output_path,
        x=X_eval,
        y=y_eval,
        edge_index=eval_edge_index,
        edge_distance=eval_edge_distance,
    )

    stats = {
        "split": split_name,
        "num_evaluation_nodes": int(len(X_eval)),
        "num_training_nodes": int(num_train),
        "num_features": int(X_eval.shape[1]),
        "k_neighbors": K,
        "num_directed_eval_edges": int(
            eval_edge_index.shape[1]
        ),
        "mean_neighbor_distance": float(
            eval_edge_distance.mean()
        ),
        "median_neighbor_distance": float(
            np.median(eval_edge_distance)
        ),
        "class_counts": {
            "benign": int(np.sum(y_eval == 0)),
            "attack": int(np.sum(y_eval == 1)),
        },
        "edge_direction": "training_neighbor_to_eval_node",
    }

    with open(
        OUTPUT_DIR / f"{split_name}_neighbor_stats.json",
        "w",
    ) as f:
        json.dump(stats, f, indent=2)

    print(json.dumps(stats, indent=2))


# --------------------------------------------------
# Build both evaluation splits
# --------------------------------------------------

build_split("val")
build_split("test")

print("\nEVALUATION NEIGHBORS COMPLETE")
print("Output:", OUTPUT_DIR)
