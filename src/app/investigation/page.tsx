"use client";

import { useState } from "react";
import {
  Search,
  ShieldAlert,
  Clock,
  User,
  Server,
  Network,
  FileSearch,
  Activity,
  ExternalLink,
  CircleDot,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

type Severity = "Critical" | "High" | "Medium";

type Investigation = {
  id: string;
  title: string;
  severity: Severity;
  status: string;
  host: string;
  user: string;
  sourceIp: string;
  time: string;
  confidence: number;
  description: string;
};

type EvidenceItem = {
  time: string;
  type: string;
  title: string;
  description: string;
  source: string;
  severity: Severity;
};

const investigations: Investigation[] = [
  {
    id: "INC-2026-0042",
    title: "Suspicious Lateral Movement",
    severity: "Critical",
    status: "Investigating",
    host: "SERVER-12",
    user: "admin-user",
    sourceIp: "192.168.1.45",
    time: "10:42:18",
    confidence: 94,
    description:
      "Multiple authentication attempts followed by unusual internal network activity.",
  },
  {
    id: "INC-2026-0038",
    title: "Unusual Privilege Escalation",
    severity: "High",
    status: "Investigating",
    host: "WORKSTATION-04",
    user: "user-04",
    sourceIp: "192.168.1.72",
    time: "09:18:43",
    confidence: 82,
    description:
      "An account attempted to access resources outside its normal permission scope.",
  },
  {
    id: "INC-2026-0031",
    title: "Suspicious Outbound Connection",
    severity: "Medium",
    status: "Open",
    host: "HOST-08",
    user: "service-account",
    sourceIp: "10.0.0.28",
    time: "08:56:10",
    confidence: 67,
    description:
      "A host generated an unusual outbound connection pattern.",
  },
];

const evidence: EvidenceItem[] = [
  {
    time: "10:42:18",
    type: "Authentication",
    title: "Repeated login failures",
    description:
      "Several unsuccessful authentication attempts were recorded.",
    source: "SERVER-12",
    severity: "High",
  },
  {
    time: "10:43:02",
    type: "Network",
    title: "Internal connection observed",
    description:
      "The host initiated a connection to another internal system.",
    source: "192.168.1.45",
    severity: "Medium",
  },
  {
    time: "10:44:26",
    type: "Privilege",
    title: "Privileged account activity",
    description:
      "An administrative account was associated with the activity.",
    source: "admin-user",
    severity: "Critical",
  },
  {
    time: "10:46:51",
    type: "Correlation",
    title: "Related events grouped",
    description:
      "Events were grouped into a single demonstration incident.",
    source: "SENTINEL Correlation",
    severity: "High",
  },
];

function SeverityBadge({ severity }: { severity: Severity }) {
  const styles: Record<Severity, string> = {
    Critical: "border-red-500/30 bg-red-500/10 text-red-400",
    High: "border-orange-500/30 bg-orange-500/10 text-orange-400",
    Medium: "border-yellow-500/30 bg-yellow-500/10 text-yellow-400",
  };

  return (
    <span
      className={`rounded-md border px-2.5 py-1 text-xs font-medium ${styles[severity]}`}
    >
      {severity}
    </span>
  );
}

export default function InvestigationPage() {
  const [selectedIncident, setSelectedIncident] =
    useState<Investigation>(investigations[0]);

  const [searchQuery, setSearchQuery] = useState("");

  const filteredInvestigations = investigations.filter((incident) =>
    `${incident.id} ${incident.title} ${incident.host}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Security Investigation
          </p>

          <h1 className="text-3xl font-semibold tracking-tight text-white">
            Investigation Workspace
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Examine incident evidence, entity relationships, and investigation
            context.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-400">
          <Activity size={16} />
          Demonstration Data
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[320px_1fr]">
        {/* Incident List */}
        <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#0d111a]">
          <div className="border-b border-slate-800 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-white">
                Active Investigations
              </h2>

              <span className="rounded-md bg-slate-800 px-2 py-1 text-xs text-slate-400">
                {investigations.length}
              </span>
            </div>

            <div className="relative mt-4">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search investigations..."
                className="w-full rounded-lg border border-slate-800 bg-[#090c12] py-2.5 pl-9 pr-3 text-sm text-white outline-none transition focus:border-cyan-500/50"
              />
            </div>
          </div>

          <div className="space-y-2 p-3">
            {filteredInvestigations.map((incident) => {
              const isSelected = selectedIncident.id === incident.id;

              return (
                <button
                  key={incident.id}
                  onClick={() => setSelectedIncident(incident)}
                  className={`w-full rounded-lg border p-4 text-left transition ${
                    isSelected
                      ? "border-cyan-500/40 bg-cyan-500/5"
                      : "border-transparent hover:border-slate-700 hover:bg-slate-800/40"
                  }`}
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500">
                      {incident.id}
                    </span>

                    <SeverityBadge severity={incident.severity} />
                  </div>

                  <h3 className="text-sm font-medium text-slate-200">
                    {incident.title}
                  </h3>

                  <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <Server size={13} />
                      {incident.host}
                    </span>

                    <span>{incident.time}</span>
                  </div>
                </button>
              );
            })}

            {filteredInvestigations.length === 0 && (
              <p className="p-4 text-sm text-slate-500">
                No investigations match your search.
              </p>
            )}
          </div>
        </section>

        {/* Investigation Details */}
        <div className="space-y-6">
          {/* Incident Summary */}
          <section className="rounded-xl border border-slate-800 bg-[#0d111a] p-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
              <div>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-slate-500">
                    {selectedIncident.id}
                  </span>

                  <SeverityBadge severity={selectedIncident.severity} />
                </div>

                <h2 className="text-xl font-semibold text-white">
                  {selectedIncident.title}
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                  {selectedIncident.description}
                </p>
              </div>

              <span className="flex shrink-0 items-center gap-2 rounded-lg border border-cyan-500/20 bg-cyan-500/5 px-3 py-2 text-xs text-cyan-400">
                <CircleDot size={14} />
                {selectedIncident.status}
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-slate-800 bg-[#090c12] p-4">
                <Server size={17} className="mb-3 text-cyan-400" />
                <p className="text-xs text-slate-500">Affected Host</p>
                <p className="mt-1 text-sm font-medium text-slate-200">
                  {selectedIncident.host}
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#090c12] p-4">
                <User size={17} className="mb-3 text-cyan-400" />
                <p className="text-xs text-slate-500">Associated User</p>
                <p className="mt-1 text-sm font-medium text-slate-200">
                  {selectedIncident.user}
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#090c12] p-4">
                <Network size={17} className="mb-3 text-cyan-400" />
                <p className="text-xs text-slate-500">Source Address</p>
                <p className="mt-1 text-sm font-medium text-slate-200">
                  {selectedIncident.sourceIp}
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#090c12] p-4">
                <ShieldAlert size={17} className="mb-3 text-cyan-400" />
                <p className="text-xs text-slate-500">Demo Confidence</p>
                <p className="mt-1 text-sm font-medium text-slate-200">
                  {selectedIncident.confidence}%
                </p>
              </div>
            </div>
          </section>

          {/* Evidence Timeline */}
          <section className="rounded-xl border border-slate-800 bg-[#0d111a] p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-white">Evidence Timeline</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Illustrative sequence of correlated security events
                </p>
              </div>

              <Clock size={18} className="text-slate-500" />
            </div>

            <div className="space-y-5">
              {evidence.map((item, index) => (
                <div key={index} className="relative flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="mt-1 h-3 w-3 rounded-full border-2 border-cyan-400 bg-cyan-400/20" />

                    {index !== evidence.length - 1 && (
                      <div className="mt-2 h-full min-h-12 w-px bg-slate-800" />
                    )}
                  </div>

                  <div className="flex-1 pb-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-medium text-slate-200">
                        {item.title}
                      </h3>

                      <span className="text-xs text-slate-500">
                        {item.time}
                      </span>
                    </div>

                    <p className="mt-1 text-sm leading-6 text-slate-400">
                      {item.description}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="rounded bg-slate-800 px-2 py-1 text-xs text-slate-400">
                        {item.type}
                      </span>

                      <span className="text-xs text-slate-500">
                        Source: {item.source}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Entity Relationships */}
          <section className="rounded-xl border border-slate-800 bg-[#0d111a] p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-semibold text-white">Related Entities</h2>

                <p className="mt-1 text-sm text-slate-500">
                  Entities associated with the selected incident
                </p>
              </div>

              <a
                href="/graph"
                className="inline-flex items-center gap-2 text-sm text-cyan-400 transition hover:text-cyan-300"
              >
                Open Graph Explorer
                <ExternalLink size={15} />
              </a>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {[
                { label: selectedIncident.host, type: "Host" },
                { label: selectedIncident.user, type: "User" },
                { label: selectedIncident.sourceIp, type: "IP Address" },
                { label: selectedIncident.id, type: "Incident" },
              ].map((entity) => (
                <div
                  key={`${entity.type}-${entity.label}`}
                  className="flex items-center gap-3 rounded-lg border border-slate-800 bg-[#090c12] px-4 py-3"
                >
                  <div className="rounded-md bg-cyan-500/10 p-2 text-cyan-400">
                    <Network size={16} />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      {entity.label}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {entity.type}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Analyst Notes */}
          <section className="rounded-xl border border-slate-800 bg-[#0d111a] p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-violet-500/10 p-2.5 text-violet-400">
                <FileSearch size={19} />
              </div>

              <div>
                <h2 className="font-semibold text-white">
                  Investigation Context
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Demonstration analyst summary
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-lg border border-violet-500/20 bg-violet-500/5 p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle
                  size={18}
                  className="mt-0.5 shrink-0 text-violet-400"
                />

                <div>
                  <p className="text-sm font-medium text-violet-300">
                    Suggested Investigation Direction
                  </p>

                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Review authentication activity, validate the relationship
                    between the affected host and associated account, and
                    inspect internal network connections for additional
                    correlated events.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-amber-400">
              <CheckCircle2 size={14} />
              This summary is static demonstration content, not an AI-generated
              conclusion.
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}