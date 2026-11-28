import {
  GitBranch,
  Network,
  ShieldAlert,
  Server,
  Users,
  Globe,
} from "lucide-react";

import SecurityGraph from "@/components/dashboard/SecurityGraph";

import { securityGraph } from "@/data/security-graph";

const nodeTypes = [
  {
    label: "Hosts",
    type: "host",
    icon: Server,
    color: "bg-cyan-400",
  },
  {
    label: "Users",
    type: "user",
    icon: Users,
    color: "bg-violet-400",
  },
  {
    label: "IP Addresses",
    type: "ip",
    icon: Globe,
    color: "bg-slate-400",
  },
  {
    label: "Alerts",
    type: "alert",
    icon: ShieldAlert,
    color: "bg-orange-400",
  },
  {
    label: "Incidents",
    type: "incident",
    icon: Network,
    color: "bg-red-400",
  },
];

export default function GraphPage() {
  return (
    <div className="space-y-8">
      {/* Heading */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-cyan-400">
            Security Knowledge Graph
          </p>

          <h1 className="mt-2 text-3xl font-semibold text-white">
            Graph Explorer
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Explore relationships between security entities and incidents.
          </p>
        </div>

        <span className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-400">
          Prototype · Static Graph
        </span>
      </div>

      {/* Graph Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard
          title="Graph Nodes"
          value={securityGraph.nodes.length}
          icon={Network}
        />

        <MetricCard
          title="Relationships"
          value={securityGraph.edges.length}
          icon={GitBranch}
        />

        <MetricCard
          title="Entity Types"
          value={nodeTypes.length}
          icon={ShieldAlert}
        />
      </div>

      {/* Legend */}
      <div className="rounded-xl border border-white/10 bg-[#0d111a] p-5">
        <p className="mb-4 text-xs font-medium uppercase tracking-wider text-slate-500">
          Entity Legend
        </p>

        <div className="flex flex-wrap gap-6">
          {nodeTypes.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.type}
                className="flex items-center gap-2"
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${item.color}`}
                />

                <Icon
                  size={15}
                  className="text-slate-400"
                />

                <span className="text-xs text-slate-400">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Graph */}
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0d111a]">
        <div className="flex items-center justify-between border-b border-white/10 p-6">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Entity Relationship Network
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Drag nodes · Scroll to zoom · Click nodes to inspect
            </p>
          </div>

          <span className="text-xs text-cyan-400">
            Interactive
          </span>
        </div>

        <SecurityGraph />
      </div>

      {/* Research Context */}
      <div className="rounded-xl border border-violet-500/20 bg-violet-500/[0.03] p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-lg bg-violet-500/10 p-3 text-violet-400">
            <GitBranch size={20} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white">
              Graph-Based Security Intelligence
            </h2>

            <p className="mt-2 max-w-4xl text-sm leading-relaxed text-slate-400">
              The proposed architecture represents security telemetry as
              a graph of entities and relationships. Graph neural networks
              can learn contextual representations from connected entities,
              helping identify suspicious relationship patterns and support
              incident correlation.
            </p>

            <p className="mt-3 text-xs text-violet-400">
              Current visualization uses a manually constructed example graph.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: number;
  icon: typeof Network;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#0d111a] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">
          {title}
        </p>

        <Icon size={18} className="text-cyan-400" />
      </div>

      <p className="mt-4 text-3xl font-semibold text-white">
        {value}
      </p>
    </div>
  );
}