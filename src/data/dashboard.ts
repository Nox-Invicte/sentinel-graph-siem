import type {
  SecurityAlert,
  ThreatActivity,
  SeverityMetric,
} from "@/types/security";

export const threatActivity: ThreatActivity[] = [
  { time: "00:00", events: 1200, threats: 45 },
  { time: "02:00", events: 980, threats: 32 },
  { time: "04:00", events: 1450, threats: 58 },
  { time: "06:00", events: 1800, threats: 72 },
  { time: "08:00", events: 2400, threats: 110 },
  { time: "10:00", events: 3100, threats: 145 },
  { time: "12:00", events: 2800, threats: 125 },
  { time: "14:00", events: 3600, threats: 180 },
  { time: "16:00", events: 4200, threats: 210 },
  { time: "18:00", events: 3900, threats: 175 },
  { time: "20:00", events: 3200, threats: 140 },
  { time: "22:00", events: 2100, threats: 90 },
];

export const severityDistribution: SeverityMetric[] = [
  { severity: "Critical", count: 12 },
  { severity: "High", count: 38 },
  { severity: "Medium", count: 64 },
  { severity: "Low", count: 28 },
];

export const recentAlerts: SecurityAlert[] = [
  {
    id: "ALT-001",
    title: "Suspicious Authentication",
    severity: "High",
    sourceIp: "192.168.1.45",
    destinationIp: "10.0.0.12",
    timestamp: "2 minutes ago",
    status: "Open",
    category: "Authentication",
  },
  {
    id: "ALT-002",
    title: "Lateral Movement Pattern",
    severity: "Critical",
    sourceIp: "10.0.0.21",
    destinationIp: "10.0.0.45",
    timestamp: "8 minutes ago",
    status: "Investigating",
    category: "Network",
  },
  {
    id: "ALT-003",
    title: "Unusual Network Traffic",
    severity: "Medium",
    sourceIp: "172.16.0.8",
    destinationIp: "8.8.8.8",
    timestamp: "15 minutes ago",
    status: "Open",
    category: "Network",
  },
  {
    id: "ALT-004",
    title: "Potential Privilege Escalation",
    severity: "High",
    sourceIp: "192.168.1.90",
    destinationIp: "10.0.0.5",
    timestamp: "21 minutes ago",
    status: "Investigating",
    category: "Endpoint",
  },
];