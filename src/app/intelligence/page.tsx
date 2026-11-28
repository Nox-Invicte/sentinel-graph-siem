import {
  BrainCircuit,
  Activity,
  Target,
  Network,
  Cpu,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

const modelMetrics = [
  {
    label: "Model Architecture",
    value: "GraphSAGE",
    description: "Proposed graph embedding model",
    icon: BrainCircuit,
  },
  {
    label: "Graph Entities",
    value: "11",
    description: "Nodes in the current showcase graph",
    icon: Network,
  },
  {
    label: "Graph Relationships",
    value: "11",
    description: "Edges in the current showcase graph",
    icon: Activity,
  },
  {
    label: "Inference Status",
    value: "Simulated",
    description: "No trained model connected",
    icon: Cpu,
  },
];

const pipelineSteps = [
  {
    number: "01",
    title: "Telemetry Ingestion",
    description:
      "Collect security events from endpoints, network sensors, and system logs.",
  },
  {
    number: "02",
    title: "Event Normalization",
    description:
      "Transform raw events into a consistent schema and extract relevant entities.",
  },
  {
    number: "03",
    title: "Knowledge Graph",
    description:
      "Represent hosts, users, IP addresses, processes, and alerts as graph entities.",
  },
  {
    number: "04",
    title: "GNN Representation Learning",
    description:
      "Learn contextual entity representations by aggregating information from graph neighbors.",
  },
  {
    number: "05",
    title: "Threat Intelligence",
    description:
      "Use learned representations to support risk scoring, anomaly detection, and correlation.",
  },
];

const entityRiskScores = [
  {
    entity: "SERVER-12",
    type: "Host",
    score: 94,
    risk: "Critical",
  },
  {
    entity: "192.168.1.45",
    type: "IP Address",
    score: 82,
    risk: "High",
  },
  {
    entity: "WORKSTATION-04",
    type: "Host",
    score: 76,
    risk: "High",
  },
  {
    entity: "admin-user",
    type: "User",
    score: 61,
    risk: "Medium",
  },
];

function getRiskColor(risk: string) {
  switch (risk) {
    case "Critical":
      return "text-red-400";

    case "High":
      return "text-orange-400";

    case "Medium":
      return "text-yellow-400";

    default:
      return "text-emerald-400";
  }
}

export default function IntelligencePage() {
  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-cyan-400">
            Graph Neural Network
          </p>

          <h1 className="mt-2 text-3xl font-semibold text-white">
            GNN Intelligence
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Graph-based security intelligence and contextual threat analysis.
          </p>
        </div>

        <span className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-400">
          Research Prototype · Model Not Trained
        </span>
      </div>

      {/* Model Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {modelMetrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <div
              key={metric.label}
              className="rounded-xl border border-white/10 bg-[#0d111a] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">
                  {metric.label}
                </p>

                <Icon
                  size={18}
                  className="text-cyan-400"
                />
              </div>

              <p className="mt-4 text-2xl font-semibold text-white">
                {metric.value}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                {metric.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Proposed Model */}
      <div className="rounded-xl border border-violet-500/20 bg-violet-500/[0.03] p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-lg bg-violet-500/10 p-3 text-violet-400">
            <BrainCircuit size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Proposed Model: GraphSAGE
            </h2>

            <p className="mt-3 max-w-4xl text-sm leading-relaxed text-slate-400">
              GraphSAGE is a neighborhood-aggregation framework that
              learns node representations by sampling and aggregating
              features from neighboring nodes. In this research,
              it is proposed as a candidate architecture for learning
              contextual representations of security entities.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {[
                "Neighborhood Aggregation",
                "Node Embeddings",
                "Contextual Risk",
                "Graph-Based Detection",
              ].map((keyword) => (
                <span
                  key={keyword}
                  className="rounded-md border border-violet-500/20 bg-violet-500/5 px-3 py-1.5 text-xs text-violet-300"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Model Pipeline */}
      <div className="rounded-xl border border-white/10 bg-[#0d111a] p-6">
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-white">
            Proposed Intelligence Pipeline
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            From raw security telemetry to graph-based intelligence
          </p>
        </div>

        <div className="space-y-3">
          {pipelineSteps.map((step, index) => (
            <div key={step.number}>
              <div className="flex items-start gap-4 rounded-lg border border-white/5 bg-white/[0.02] p-4">
                <span className="font-mono text-sm text-cyan-400">
                  {step.number}
                </span>

                <div className="flex-1">
                  <h3 className="text-sm font-medium text-white">
                    {step.title}
                  </h3>

                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {step.description}
                  </p>
                </div>
              </div>

              {index !== pipelineSteps.length - 1 && (
                <div className="flex justify-center py-2">
                  <ArrowRight
                    size={15}
                    className="rotate-90 text-slate-600"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Entity Risk Scores */}
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0d111a]">
        <div className="border-b border-white/10 p-6">
          <h2 className="text-sm font-semibold text-white">
            Illustrative Entity Risk Scores
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Example scores for demonstrating the intended interface
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 text-xs text-slate-500">
                <th className="px-6 py-4 font-medium">
                  Entity
                </th>

                <th className="px-6 py-4 font-medium">
                  Type
                </th>

                <th className="px-6 py-4 font-medium">
                  Risk Score
                </th>

                <th className="px-6 py-4 font-medium">
                  Risk Level
                </th>
              </tr>
            </thead>

            <tbody>
              {entityRiskScores.map((entity) => (
                <tr
                  key={entity.entity}
                  className="border-b border-white/5"
                >
                  <td className="px-6 py-4 font-mono text-sm text-slate-300">
                    {entity.entity}
                  </td>

                  <td className="px-6 py-4 text-xs text-slate-500">
                    {entity.type}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/5">
                        <div
                          className="h-full rounded-full bg-cyan-400"
                          style={{
                            width: `${entity.score}%`,
                          }}
                        />
                      </div>

                      <span className="font-mono text-xs text-slate-300">
                        {entity.score}
                      </span>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`text-xs font-medium ${getRiskColor(entity.risk)}`}
                    >
                      {entity.risk}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-white/10 p-4">
          <p className="text-xs leading-relaxed text-amber-400/80">
            These values are manually defined demonstration data.
            They are not model predictions, evaluation metrics,
            or evidence of detection performance.
          </p>
        </div>
      </div>

      {/* Research Objectives */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <ResearchCard
          icon={Target}
          title="Research Objective"
          description="Investigate whether graph-based contextual learning can improve security event correlation and threat prioritization compared with isolated event analysis."
        />

        <ResearchCard
          icon={ShieldCheck}
          title="Evaluation Plan"
          description="Evaluate the implemented model using appropriate datasets, detection metrics, correlation quality, inference latency, and resource consumption."
        />
      </div>
    </div>
  );
}

function ResearchCard({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Target;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#0d111a] p-6">
      <div className="flex items-center gap-3">
        <Icon
          size={19}
          className="text-cyan-400"
        />

        <h2 className="text-sm font-semibold text-white">
          {title}
        </h2>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-slate-400">
        {description}
      </p>
    </div>
  );
}