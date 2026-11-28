import {
  ShieldCheck,
  Crosshair,
  Search,
  Network,
  Activity,
  Info,
  ArrowUpRight,
} from "lucide-react";

const detections = [
  {
    id: "DET-001",
    name: "Suspicious Process Communication",
    tactic: "Command and Control",
    technique: "T1071",
    description:
      "Investigate processes communicating with unusual or potentially suspicious network endpoints.",
    indicators: ["Process", "Destination IP", "Network Connection"],
    severity: "High",
    status: "Planned",
  },
  {
    id: "DET-002",
    name: "Unusual Authentication Activity",
    tactic: "Credential Access",
    technique: "T1110",
    description:
      "Analyze repeated authentication failures and unusual login patterns across connected hosts.",
    indicators: ["User", "Authentication Event", "Host"],
    severity: "Medium",
    status: "Planned",
  },
  {
    id: "DET-003",
    name: "Suspicious Remote Access",
    tactic: "Lateral Movement",
    technique: "T1021",
    description:
      "Explore relationships between hosts and remote service activity to identify suspicious movement.",
    indicators: ["Source Host", "Destination Host", "Remote Service"],
    severity: "High",
    status: "Planned",
  },
  {
    id: "DET-004",
    name: "Potential Data Exfiltration",
    tactic: "Exfiltration",
    technique: "T1041",
    description:
      "Investigate unusual outbound communication and relationships between processes and network endpoints.",
    indicators: ["Process", "Network Flow", "Outbound Traffic"],
    severity: "Critical",
    status: "Planned",
  },
];

const tactics = [
  {
    name: "Initial Access",
    description: "Entry into a target environment",
  },
  {
    name: "Execution",
    description: "Running malicious or unauthorized code",
  },
  {
    name: "Credential Access",
    description: "Obtaining account credentials",
  },
  {
    name: "Lateral Movement",
    description: "Moving between systems",
  },
  {
    name: "Command and Control",
    description: "Communication with attacker infrastructure",
  },
  {
    name: "Exfiltration",
    description: "Removing data from an environment",
  },
];

const severityStyles: Record<string, string> = {
  Critical: "border-red-500/20 bg-red-500/10 text-red-400",
  High: "border-orange-500/20 bg-orange-500/10 text-orange-400",
  Medium: "border-yellow-500/20 bg-yellow-500/10 text-yellow-400",
};

export default function DetectionsPage() {
  return (
    <main className="space-y-8 p-6 md:p-8">
      {/* Header */}
      <section>
        <div className="mb-3 flex items-center gap-2 text-sm text-cyan-400">
          <ShieldCheck size={16} />
          <span>Detection Engineering</span>
        </div>

        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              Detection Rules
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              Proposed detection concepts mapped to the MITRE ATT&CK
              knowledge base.
            </p>
          </div>

          <span className="w-fit rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-400">
            Rules Not Yet Implemented
          </span>
        </div>
      </section>

      {/* Summary Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Detection Concepts",
            value: detections.length.toString(),
            icon: Crosshair,
          },
          {
            label: "Mapped Tactics",
            value: new Set(detections.map((d) => d.tactic)).size.toString(),
            icon: ShieldCheck,
          },
          {
            label: "Planned Rules",
            value: detections.filter((d) => d.status === "Planned").length.toString(),
            icon: Activity,
          },
          {
            label: "Active Rules",
            value: "0",
            icon: Network,
          },
        ].map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-xl border border-white/10 bg-slate-900/50 p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">{card.label}</span>
                <Icon size={18} className="text-cyan-400" />
              </div>

              <p className="mt-3 text-2xl font-bold text-white">
                {card.value}
              </p>
            </div>
          );
        })}
      </section>

      {/* Detection Concepts */}
      <section>
        <div className="mb-5 flex items-center gap-3">
          <Search size={20} className="text-cyan-400" />

          <h2 className="text-xl font-semibold text-white">
            Proposed Detection Concepts
          </h2>
        </div>

        <div className="space-y-4">
          {detections.map((detection) => (
            <article
              key={detection.id}
              className="rounded-xl border border-white/10 bg-slate-900/50 p-5"
            >
              <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-cyan-400">
                      {detection.id}
                    </span>

                    <span
                      className={`rounded-md border px-2 py-1 text-xs ${
                        severityStyles[detection.severity]
                      }`}
                    >
                      {detection.severity}
                    </span>

                    <span className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs text-slate-400">
                      {detection.status}
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-semibold text-white">
                    {detection.name}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {detection.description}
                  </p>
                </div>

                <div className="shrink-0 rounded-lg border border-cyan-500/20 bg-cyan-500/5 px-3 py-2">
                  <p className="text-xs text-slate-500">ATT&CK Technique</p>
                  <p className="mt-1 font-mono text-sm text-cyan-400">
                    {detection.technique}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/5 pt-4">
                <span className="text-xs text-slate-500">Tactic:</span>

                <span className="text-xs text-slate-300">
                  {detection.tactic}
                </span>

                <span className="mx-2 text-slate-700">|</span>

                <span className="text-xs text-slate-500">Graph Indicators:</span>

                {detection.indicators.map((indicator) => (
                  <span
                    key={indicator}
                    className="rounded-md bg-white/5 px-2 py-1 text-xs text-slate-400"
                  >
                    {indicator}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ATT&CK Tactics */}
      <section>
        <div className="mb-5 flex items-center gap-3">
          <Crosshair size={20} className="text-cyan-400" />

          <h2 className="text-xl font-semibold text-white">
            ATT&CK Tactic Coverage
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tactics.map((tactic) => (
            <div
              key={tactic.name}
              className="rounded-xl border border-white/10 bg-slate-900/50 p-4"
            >
              <h3 className="text-sm font-semibold text-white">
                {tactic.name}
              </h3>

              <p className="mt-2 text-xs leading-5 text-slate-400">
                {tactic.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Research Note */}
      <section className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
        <div className="flex items-center gap-3">
          <Info size={18} className="text-amber-400" />

          <h2 className="font-semibold text-amber-300">
            Research & Mapping Notice
          </h2>
        </div>

        <p className="mt-3 text-sm leading-6 text-slate-300">
          These entries are demonstration concepts. ATT&CK technique IDs
          provide reference mappings and do not establish that a technique
          has been detected. Detection logic, telemetry requirements,
          validation, and false-positive analysis remain future work.
        </p>

        <a
          href="https://attack.mitre.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300"
        >
          Explore MITRE ATT&CK
          <ArrowUpRight size={15} />
        </a>
      </section>
    </main>
  );
}