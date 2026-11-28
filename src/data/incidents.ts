import type { SecurityIncident } from "@/types/security";

export const incidents: SecurityIncident[] = [
  {
    id: "INC-001",
    title: "Coordinated Lateral Movement",
    description:
      "Multiple authentication anomalies and suspicious internal connections indicate a possible lateral movement sequence across enterprise hosts.",
    severity: "Critical",
    status: "Investigating",
    affectedAssets: [
      "WORKSTATION-04",
      "SERVER-12",
      "DC-01",
    ],
    relatedAlertIds: ["ALT-002", "ALT-004"],
    correlationConfidence: 94.7,
    firstSeen: "08:42:12",
    lastSeen: "09:15:34",
    attackTechnique: "T1021 - Remote Services",
  },
  {
    id: "INC-002",
    title: "Suspicious Authentication Cluster",
    description:
      "Repeated authentication failures followed by successful access from an unusual internal source.",
    severity: "High",
    status: "Open",
    affectedAssets: [
      "WORKSTATION-08",
      "AUTH-SERVER-02",
    ],
    relatedAlertIds: ["ALT-001"],
    correlationConfidence: 87.3,
    firstSeen: "09:02:18",
    lastSeen: "09:21:46",
    attackTechnique: "T1078 - Valid Accounts",
  },
  {
    id: "INC-003",
    title: "Unusual Network Communication",
    description:
      "An endpoint generated network traffic patterns that differ from its normal communication profile.",
    severity: "Medium",
    status: "Contained",
    affectedAssets: [
      "ENDPOINT-17",
    ],
    relatedAlertIds: ["ALT-003"],
    correlationConfidence: 78.5,
    firstSeen: "09:11:05",
    lastSeen: "09:29:10",
    attackTechnique: "T1071 - Application Layer Protocol",
  },
];