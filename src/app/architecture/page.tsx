"use client";

import {
  Activity,
  Database,
  Network,
  BrainCircuit,
  ShieldCheck,
  Search,
  Server,
  Workflow,
  ArrowDown,
  Cpu,
  Layers3,
  GitBranch,
} from "lucide-react";

type ArchitectureStage = {
  number: string;
  title: string;
  description: string;
  technology: string;
  icon: React.ElementType;
  color: string;
};

const architectureStages: ArchitectureStage[] = [
  {
    number: "01",
    title: "Telemetry Ingestion",
    description:
      "Collect security events from endpoints, network infrastructure, and system logs.",
    technology: "Sysmon · Wazuh · Zeek",
    icon: Activity,
    color: "cyan",
  },
  {
    number: "02",
    title: "Event Processing",
    description:
      "Normalize event formats, extract entities, and prepare structured security records.",
    technology: "Python · FastAPI",
    icon: Workflow,
    color: "blue",
  },
  {
    number: "03",
    title: "Security Knowledge Graph",
    description:
      "Represent users, hosts, IP addresses, processes, and alerts as connected graph entities.",
    technology: "NetworkX · Neo4j",
    icon: Network,
    color: "violet",
  },
  {
    number: "04",
    title: "GNN Intelligence",
    description:
      "Learn graph-based representations and support contextual threat detection and risk analysis.",
    technology: "GraphSAGE · PyTorch Geometric",
    icon: BrainCircuit,
    color: "purple",
  },
  {
    number: "05",
    title: "Incident Correlation",
    description:
      "Combine related events and graph relationships to support incident prioritization.",
    technology: "Correlation Engine · Risk Scoring",
    icon: GitBranch,
    color: "orange",
  },
  {
    number: "06",
    title: "Analyst Investigation",
    description:
      "Present alerts, evidence, entity relationships, and investigation context to security analysts.",
    technology: "Next.js · React · Cytoscape.js",
    icon: Search,
    color: "emerald",
  },
];

const components = [
  {
    title: "Telemetry Layer",
    description:
      "Security event collection from endpoint and network data sources.",
    icon: Server,
    status: "Planned",
  },
  {
    title: "Processing Layer",
    description:
      "Event normalization, entity extraction, and graph preparation.",
    icon: Workflow,
    status: "Planned",
  },
  {
    title: "Graph Layer",
    description:
      "Entity relationships, graph storage, and neighborhood traversal.",
    icon: Network,
    status: "Prototype Data",
  },
  {
    title: "Intelligence Layer",
    description:
      "GraphSAGE embeddings, anomaly analysis, and contextual risk scoring.",
    icon: BrainCircuit,
    status: "Research Stage",
  },
  {
    title: "Application Layer",
    description:
      "Dashboard, alert management, graph exploration, and investigations.",
    icon: Layers3,
    status: "Frontend Prototype",
  },
];

const technologies = [
  {
    category: "Frontend",
    items: ["Next.js", "React", "Tailwind CSS", "Cytoscape.js"],
  },
  {
    category: "Backend",
    items: ["Python", "FastAPI"],
  },
  {
    category: "Graph & Storage",
    items: ["NetworkX", "Neo4j", "PostgreSQL"],
  },
  {
    category: "Machine Learning",
    items: ["PyTorch", "PyTorch Geometric", "GraphSAGE"],
  },
  {
    category: "Security Telemetry",
    items: ["Sysmon", "Wazuh", "Zeek"],
  },
];

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Planned: "border-slate-700 bg-slate-800/60 text-slate-400",
    "Prototype Data":
      "border-amber-500/20 bg-amber-500/5 text-amber-400",
    "Research Stage":
      "border-violet-500/20 bg-violet-500/5 text-violet-400",
    "Frontend Prototype":
      "border-cyan-500/20 bg-cyan-500/5 text-cyan-400",
  };

  return (
    <span
      className={`rounded-md border px-2.5 py-1 text-xs ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export default function ArchitecturePage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            System Design
          </p>

          <h1 className="text-3xl font-semibold tracking-tight text-white">
            System Architecture
          </h1>

          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
            A proposed graph-enhanced security intelligence architecture
            connecting telemetry, graph representation learning, incident
            correlation, and analyst investigation.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-400">
          <Activity size={16} />
          Proposed Architecture
        </div>
      </header>

      {/* Architecture Flow */}
      <section className="rounded-xl border border-slate-800 bg-[#0d111a] p-5 sm:p-7">
        <div className="mb-7 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-white">
              Intelligence Pipeline
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              End-to-end conceptual data flow
            </p>
          </div>

          <Workflow size={20} className="text-cyan-400" />
        </div>

        <div className="space-y-3">
          {architectureStages.map((stage, index) => {
            const Icon = stage.icon;

            return (
              <div key={stage.number}>
                <div className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-[#090c12] p-5 transition hover:border-slate-700 sm:flex-row sm:items-center">
                  <div className="flex shrink-0 items-center gap-4">
                    <span className="text-xs font-medium text-slate-600">
                      {stage.number}
                    </span>

                    <div className="rounded-lg border border-cyan-500/10 bg-cyan-500/5 p-3 text-cyan-400">
                      <Icon size={21} />
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium text-slate-200">
                      {stage.title}
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-slate-400">
                      {stage.description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {stage.technology.split(" · ").map((technology) => (
                        <span
                          key={technology}
                          className="rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs text-slate-500"
                        >
                          {technology}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="hidden shrink-0 text-xs text-slate-600 md:block">
                    Stage {stage.number}
                  </div>
                </div>

                {index !== architectureStages.length - 1 && (
                  <div className="flex justify-center py-2">
                    <ArrowDown size={17} className="text-slate-600" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Architecture Layers */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-semibold text-white">
            Architecture Layers
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Responsibilities of each major system layer
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {components.map((component) => {
            const Icon = component.icon;

            return (
              <div
                key={component.title}
                className="rounded-xl border border-slate-800 bg-[#0d111a] p-5 transition hover:border-cyan-500/20"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="rounded-lg border border-cyan-500/10 bg-cyan-500/5 p-3 text-cyan-400">
                    <Icon size={20} />
                  </div>

                  <StatusBadge status={component.status} />
                </div>

                <h3 className="mt-5 font-semibold text-slate-200">
                  {component.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {component.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Technology Stack */}
      <section className="rounded-xl border border-slate-800 bg-[#0d111a] p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-cyan-500/5 p-2.5 text-cyan-400">
            <Cpu size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-white">
              Proposed Technology Stack
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Technologies selected for the planned implementation
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {technologies.map((group) => (
            <div
              key={group.category}
              className="rounded-lg border border-slate-800 bg-[#090c12] p-4"
            >
              <h3 className="text-sm font-medium text-cyan-400">
                {group.category}
              </h3>

              <div className="mt-3 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-md bg-slate-800/70 px-2.5 py-1.5 text-xs text-slate-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Research Note */}
      <section className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck
            size={20}
            className="mt-0.5 shrink-0 text-violet-400"
          />

          <div>
            <h2 className="font-semibold text-violet-300">
              Research and Implementation Status
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              This architecture represents the proposed system design.
              The current showcase demonstrates the frontend workflow using
              illustrative data. Backend telemetry integration, graph
              construction, GraphSAGE training, inference, and quantitative
              evaluation remain part of the planned implementation.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}