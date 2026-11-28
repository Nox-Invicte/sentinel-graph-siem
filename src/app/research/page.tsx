import {
  BookOpen,
  Target,
  Network,
  FlaskConical,
  BarChart3,
  Clock,
  ArrowRight,
} from "lucide-react";

const objectives = [
  {
    number: "01",
    title: "Security Event Correlation",
    description:
      "Represent security entities and their relationships as a graph to support contextual event analysis.",
  },
  {
    number: "02",
    title: "Graph-Based Threat Detection",
    description:
      "Investigate Graph Neural Networks, particularly GraphSAGE, for learning representations of connected security entities.",
  },
  {
    number: "03",
    title: "Threat Prioritization",
    description:
      "Explore how graph context can help identify suspicious relationships and prioritize security events.",
  },
  {
    number: "04",
    title: "Explainable Investigation",
    description:
      "Provide analysts with connected entities, evidence, and relationship context to support investigation.",
  },
];

const methodology = [
  {
    step: "01",
    title: "Telemetry Collection",
    description:
      "Collect security events from sources such as system logs, network telemetry, and endpoint monitoring.",
  },
  {
    step: "02",
    title: "Data Normalization",
    description:
      "Normalize events and extract entities such as IP addresses, users, hosts, and processes.",
  },
  {
    step: "03",
    title: "Knowledge Graph Construction",
    description:
      "Create graph nodes and edges representing entities and their security relationships.",
  },
  {
    step: "04",
    title: "GNN-Based Analysis",
    description:
      "Evaluate GraphSAGE-based node representations and graph-context-aware threat scoring.",
  },
  {
    step: "05",
    title: "Investigation & Evaluation",
    description:
      "Analyze detection results, investigate relationships, and evaluate model performance.",
  },
];

const metrics = [
  {
    name: "Precision",
    description: "Proportion of predicted threats that are relevant.",
  },
  {
    name: "Recall",
    description: "Proportion of relevant threats successfully detected.",
  },
  {
    name: "F1-Score",
    description: "Harmonic mean of precision and recall.",
  },
  {
    name: "Inference Latency",
    description: "Time required to produce a model prediction.",
  },
];

export default function ResearchPage() {
  return (
    <main className="space-y-8 p-6 md:p-8">
      {/* Header */}
      <section>
        <div className="mb-3 flex items-center gap-2 text-sm text-cyan-400">
          <BookOpen size={16} />
          <span>Research Documentation</span>
        </div>

        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              Research Overview
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              The research direction, objectives, and proposed methodology
              behind SENTINEL.
            </p>
          </div>

          <span className="w-fit rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-400">
            Research in Progress
          </span>
        </div>
      </section>

      {/* Research Problem */}
      <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-xl bg-cyan-500/10 p-3 text-cyan-400">
            <Network size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Research Problem
            </h2>
            <p className="text-xs text-slate-500">
              Context-aware security event analysis
            </p>
          </div>
        </div>

        <p className="text-sm leading-7 text-slate-300">
          Traditional security monitoring systems often analyze events
          individually or rely on predefined correlation rules. However,
          security threats may involve relationships between multiple entities,
          including users, hosts, processes, and network addresses.
        </p>

        <p className="mt-4 text-sm leading-7 text-slate-300">
          SENTINEL investigates whether representing these relationships as a
          security knowledge graph and applying Graph Neural Networks can
          improve contextual threat analysis and investigation.
        </p>
      </section>

      {/* Objectives */}
      <section>
        <div className="mb-5 flex items-center gap-3">
          <Target className="text-cyan-400" size={20} />

          <h2 className="text-xl font-semibold text-white">
            Research Objectives
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {objectives.map((objective) => (
            <div
              key={objective.number}
              className="rounded-xl border border-white/10 bg-slate-900/50 p-5 transition hover:border-cyan-500/30"
            >
              <span className="text-sm font-semibold text-cyan-400">
                {objective.number}
              </span>

              <h3 className="mt-3 font-semibold text-white">
                {objective.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                {objective.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Methodology */}
      <section>
        <div className="mb-5 flex items-center gap-3">
          <FlaskConical className="text-cyan-400" size={20} />

          <h2 className="text-xl font-semibold text-white">
            Proposed Methodology
          </h2>
        </div>

        <div className="space-y-3">
          {methodology.map((item, index) => (
            <div
              key={item.step}
              className="flex gap-4 rounded-xl border border-white/10 bg-slate-900/50 p-5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-cyan-500/20 bg-cyan-500/10 text-sm font-semibold text-cyan-400">
                {item.step}
              </div>

              <div className="flex-1">
                <h3 className="font-semibold text-white">{item.title}</h3>

                <p className="mt-1 text-sm leading-6 text-slate-400">
                  {item.description}
                </p>
              </div>

              {index < methodology.length - 1 && (
                <ArrowRight
                  size={16}
                  className="mt-3 hidden text-slate-600 md:block"
                />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Evaluation */}
      <section>
        <div className="mb-5 flex items-center gap-3">
          <BarChart3 className="text-cyan-400" size={20} />

          <h2 className="text-xl font-semibold text-white">
            Evaluation Criteria
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {metrics.map((metric) => (
            <div
              key={metric.name}
              className="rounded-xl border border-white/10 bg-slate-900/50 p-5"
            >
              <h3 className="font-semibold text-white">{metric.name}</h3>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                {metric.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Status */}
      <section className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
        <div className="flex items-center gap-3">
          <Clock size={18} className="text-amber-400" />

          <h2 className="font-semibold text-amber-300">
            Implementation Status
          </h2>
        </div>

        <p className="mt-3 text-sm leading-6 text-slate-300">
          The current interface is a frontend research showcase. Graph
          structures, model metrics, and threat intelligence displayed in
          demonstration pages are illustrative. Backend integration, dataset
          preparation, model training, and experimental validation are planned
          research activities.
        </p>
      </section>
    </main>
  );
}