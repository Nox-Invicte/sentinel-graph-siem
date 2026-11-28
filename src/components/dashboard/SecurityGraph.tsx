"use client";

import { useEffect, useRef, useState } from "react";

import type cytoscape from "cytoscape";

import type {
  SecurityGraphNode,
} from "@/types/security";

import { securityGraph } from "@/data/security-graph";

export default function SecurityGraph() {
  const containerRef = useRef<HTMLDivElement>(null);

  const graphRef = useRef<cytoscape.Core | null>(null);

  const [selectedNode, setSelectedNode] =
    useState<SecurityGraphNode | null>(null);

  useEffect(() => {
  let graph: cytoscape.Core | null = null;
  let cancelled = false;
  let selectionTimer: ReturnType<typeof setTimeout> | undefined;

  async function initializeGraph() {
    if (!containerRef.current) return;

    const cytoscapeModule = await import("cytoscape");

    // Prevent graph creation if the component was already unmounted
    if (cancelled || !containerRef.current) {
      return;
    }

    const cytoscapeInstance = cytoscapeModule.default;

    graph = cytoscapeInstance({
      container: containerRef.current,

      elements: [
        ...securityGraph.nodes.map((node) => ({
          data: {
            id: node.id,
            label: node.label,
            type: node.type,
            severity: node.severity,
          },
        })),

        ...securityGraph.edges.map((edge) => ({
          data: {
            id: edge.id,
            source: edge.source,
            target: edge.target,
            label: edge.label,
          },
        })),
      ],

      style: [
        {
          selector: "node",
          style: {
            label: "data(label)",
            "text-valign": "bottom",
            "text-halign": "center",
            "font-size": 10,
            color: "#94a3b8",
            "text-margin-y": 8,
            "background-color": "#334155",
            width: 34,
            height: 34,
            "border-width": 1,
            "border-color": "#64748b",
          },
        },

        {
          selector: 'node[type = "host"]',
          style: {
            "background-color": "#06b6d4",
            "border-color": "#67e8f9",
            shape: "round-rectangle",
            width: 42,
            height: 42,
          },
        },

        {
          selector: 'node[type = "user"]',
          style: {
            "background-color": "#8b5cf6",
            "border-color": "#c4b5fd",
            shape: "ellipse",
          },
        },

        {
          selector: 'node[type = "ip"]',
          style: {
            "background-color": "#64748b",
            "border-color": "#cbd5e1",
            shape: "diamond",
          },
        },

        {
          selector: 'node[type = "alert"]',
          style: {
            "background-color": "#f97316",
            "border-color": "#fdba74",
            shape: "triangle",
            width: 30,
            height: 30,
          },
        },

        {
          selector: 'node[type = "incident"]',
          style: {
            "background-color": "#ef4444",
            "border-color": "#fca5a5",
            shape: "hexagon",
            width: 48,
            height: 48,
          },
        },

        {
          selector: "edge",
          style: {
            width: 1.5,
            "line-color": "#334155",
            "target-arrow-color": "#64748b",
            "target-arrow-shape": "triangle",
            "curve-style": "bezier",
            label: "data(label)",
            "font-size": 7,
            color: "#64748b",
            "text-rotation": "autorotate",
            "text-background-color": "#080b11",
            "text-background-opacity": 1,
            "text-background-padding": "2px",
          },
        },

        {
          selector: "node:selected",
          style: {
            "border-width": 4,
            "border-color": "#ffffff",
            "border-opacity": 0.9,
          },
        },
      ],

      layout: {
        name: "cose",
        animate: true,
        animationDuration: 800,
        padding: 80,
        nodeRepulsion: 18000,
        idealEdgeLength: 180,
        nodeOverlap: 30,
        gravity: 0.15,
        numIter: 1500,
        componentSpacing: 180,
      },

      minZoom: 0.3,
      maxZoom: 2.5,
      wheelSensitivity: 0.15,
    });

    graphRef.current = graph;

    graph.on("tap", "node", (event) => {
      const nodeData = event.target.data();

      const matchingNode = securityGraph.nodes.find(
        (node) => node.id === nodeData.id
      );

      if (matchingNode) {
        setSelectedNode(matchingNode);
      }
    });

    graph.on("tap", (event) => {
      if (event.target === graph) {
        setSelectedNode(null);
      }
    });
    // Select and focus a node requested through the URL
    const requestedNodeId = new URLSearchParams(
    window.location.search
    ).get("node");

    if (requestedNodeId) {
    const matchingNode = securityGraph.nodes.find(
        (node) => node.id === requestedNodeId
    );

    const graphNode = graph.getElementById(requestedNodeId);

    if (matchingNode && graphNode.length > 0) {
        selectionTimer = setTimeout(() => {
        if (cancelled || !graph || graph.destroyed()) return;

        setSelectedNode(matchingNode);

        graphNode.select();

        graph.animate(
            {
            center: { eles: graphNode },
            zoom: 1.2,
            },
            {
            duration: 600,
            }
        );
        }, 0);
    }
    }
  }

  initializeGraph();

  return () => {
    // Mark initialization as cancelled
    cancelled = true;
    if (selectionTimer) {
        clearTimeout(selectionTimer);
    }

    if (graph) {
      // Stop any running layout or animation
      graph.stop();

      // Destroy the Cytoscape instance safely
      if (!graph.destroyed()) {
        graph.destroy();
      }
    }

    graphRef.current = null;
  };
}, []);

  function resetGraph() {
    graphRef.current?.fit(undefined, 40);
  }

  return (
    <div className="relative">
      {/* Graph Canvas */}
      <div
        ref={containerRef}
        className="h-[600px] w-full rounded-xl bg-[#080b11]"
      />

      {/* Controls */}
      <div className="absolute right-4 top-4">
        <button
          onClick={resetGraph}
          className="rounded-lg border border-white/10 bg-[#0d111a] px-3 py-2 text-xs text-slate-300 transition hover:border-cyan-500/30 hover:text-cyan-400"
        >
          Reset View
        </button>
      </div>

      {/* Selected Node */}
      {selectedNode && (
        <div className="absolute bottom-4 left-4 w-64 rounded-xl border border-cyan-500/20 bg-[#0d111a]/95 p-4 backdrop-blur">
          <p className="text-[10px] uppercase tracking-wider text-cyan-400">
            Selected Entity
          </p>

          <h3 className="mt-2 text-sm font-semibold text-white">
            {selectedNode.label}
          </h3>

          <p className="mt-2 text-xs capitalize text-slate-400">
            Type: {selectedNode.type}
          </p>

          {selectedNode.severity && (
            <p className="mt-2 text-xs text-orange-400">
              Severity: {selectedNode.severity}
            </p>
          )}

          <button
            onClick={() => setSelectedNode(null)}
            className="mt-4 text-xs text-slate-500 hover:text-white"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}