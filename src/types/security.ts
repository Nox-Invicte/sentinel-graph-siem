export type Severity = "Critical" | "High" | "Medium" | "Low";

export type AlertStatus =
  | "Open"
  | "Investigating"
  | "Resolved";

export interface SecurityAlert {
  id: string;
  title: string;
  severity: Severity;
  sourceIp: string;
  destinationIp: string;
  timestamp: string;
  status: AlertStatus;
  category: string;
}

export interface ThreatActivity {
  time: string;
  events: number;
  threats: number;
}

export interface SeverityMetric {
  severity: Severity;
  count: number;
}

export interface SecurityIncident {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  status: "Open" | "Investigating" | "Contained" | "Resolved";
  affectedAssets: string[];
  relatedAlertIds: string[];
  correlationConfidence: number;
  firstSeen: string;
  lastSeen: string;
  attackTechnique: string;
}

export type GraphNodeType =
  | "host"
  | "user"
  | "ip"
  | "alert"
  | "incident";

export interface SecurityGraphNode {
  id: string;
  label: string;
  type: GraphNodeType;
  severity?: Severity;
}

export interface SecurityGraphEdge {
  id: string;
  source: string;
  target: string;
  label: string;
}

export interface SecurityGraphData {
  nodes: SecurityGraphNode[];
  edges: SecurityGraphEdge[];
}