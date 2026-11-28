import { recentAlerts } from "@/data/dashboard";
import { incidents } from "@/data/incidents";
import { securityGraph } from "@/data/security-graph";

export type SearchCategory =
  | "Alert"
  | "Incident"
  | "Graph Entity";

export interface SearchRecord {
  id: string;
  title: string;
  description: string;
  category: SearchCategory;
  href: string;
  keywords: string[];
  severity?: string;
}

export const searchIndex: SearchRecord[] = [
  // Security Alerts
  ...recentAlerts.map((alert) => ({
    id: alert.id,
    title: alert.title,
    description: `${alert.category} · ${alert.sourceIp} → ${alert.destinationIp}`,
    category: "Alert" as const,
    href: `/alerts?record=${encodeURIComponent(alert.id)}`,
    keywords: [
      alert.id,
      alert.title,
      alert.category,
      alert.sourceIp,
      alert.destinationIp,
      alert.severity,
      alert.status,
      alert.timestamp,
    ],
    severity: alert.severity,
  })),

  // Security Incidents
  ...incidents.map((incident) => ({
    id: incident.id,
    title: incident.title,
    description: incident.description,
    category: "Incident" as const,
    href: `/incidents?record=${encodeURIComponent(incident.id)}`,
    keywords: [
      incident.id,
      incident.title,
      incident.description,
      incident.severity,
      incident.status,
      ...incident.affectedAssets,
      ...incident.relatedAlertIds,
      incident.attackTechnique,
      String(incident.correlationConfidence),
    ],
    severity: incident.severity,
  })),

  // Security Graph Entities
  ...securityGraph.nodes.map((node) => ({
    id: node.id,
    title: node.label,
    description: `${node.type} · Graph Entity`,
    category: "Graph Entity" as const,
    href: `/graph?node=${encodeURIComponent(node.id)}`,
    keywords: [
      node.id,
      node.label,
      node.type,
      node.severity ?? "",
    ],
    severity: node.severity,
  })),
];