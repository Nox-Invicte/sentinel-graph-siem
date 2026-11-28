import type { SecurityGraphData } from "@/types/security";

export const securityGraph: SecurityGraphData = {
  nodes: [
    {
      id: "user-01",
      label: "admin-user",
      type: "user",
    },
    {
      id: "user-02",
      label: "service-account",
      type: "user",
    },
    {
      id: "host-01",
      label: "WORKSTATION-04",
      type: "host",
    },
    {
      id: "host-02",
      label: "SERVER-12",
      type: "host",
    },
    {
      id: "host-03",
      label: "DC-01",
      type: "host",
    },
    {
      id: "ip-01",
      label: "192.168.1.45",
      type: "ip",
    },
    {
      id: "ip-02",
      label: "10.0.0.21",
      type: "ip",
    },
    {
      id: "alert-01",
      label: "ALT-001",
      type: "alert",
      severity: "High",
    },
    {
      id: "alert-02",
      label: "ALT-002",
      type: "alert",
      severity: "Critical",
    },
    {
      id: "alert-03",
      label: "ALT-004",
      type: "alert",
      severity: "High",
    },
    {
      id: "incident-01",
      label: "INC-001",
      type: "incident",
      severity: "Critical",
    },
  ],

  edges: [
    {
      id: "edge-01",
      source: "user-01",
      target: "host-01",
      label: "AUTHENTICATES",
    },
    {
      id: "edge-02",
      source: "user-02",
      target: "host-02",
      label: "ACCESS",
    },
    {
      id: "edge-03",
      source: "host-01",
      target: "host-02",
      label: "CONNECTS TO",
    },
    {
      id: "edge-04",
      source: "host-02",
      target: "host-03",
      label: "LATERAL ACCESS",
    },
    {
      id: "edge-05",
      source: "ip-01",
      target: "host-01",
      label: "SOURCE IP",
    },
    {
      id: "edge-06",
      source: "ip-02",
      target: "host-02",
      label: "SOURCE IP",
    },
    {
      id: "edge-07",
      source: "host-01",
      target: "alert-01",
      label: "GENERATES",
    },
    {
      id: "edge-08",
      source: "host-02",
      target: "alert-02",
      label: "GENERATES",
    },
    {
      id: "edge-09",
      source: "host-03",
      target: "alert-03",
      label: "GENERATES",
    },
    {
      id: "edge-10",
      source: "alert-02",
      target: "incident-01",
      label: "CORRELATED INTO",
    },
    {
      id: "edge-11",
      source: "alert-03",
      target: "incident-01",
      label: "CORRELATED INTO",
    },
  ],
};