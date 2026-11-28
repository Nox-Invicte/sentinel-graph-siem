import {
  Activity,
  AlertTriangle,
  Network,
  ShieldCheck,
} from "lucide-react";

import ThreatActivityChart from "@/components/dashboard/ThreatActivityChart";
import SeverityChart from "@/components/dashboard/SeverityChart";
import SeverityLegend from "@/components/dashboard/SeverityLegend";

import { recentAlerts } from "@/data/dashboard";

const metrics = [
  {
    title: "Total Events",
    value: "24,891",
    change: "+12.8%",
    icon: Activity,
  },
  {
    title: "Active Alerts",
    value: "142",
    change: "+8.2%",
    icon: AlertTriangle,
  },
  {
    title: "Correlated Incidents",
    value: "18",
    change: "+3 today",
    icon: Network,
  },
  {
    title: "Threat Detection",
    value: "96.4%",
    change: "Simulated",
    icon: ShieldCheck,
  },
];

const severityStyles: Record<string, string> = {
  Critical: "text-red-400",
  High: "text-orange-400",
  Medium: "text-yellow-400",
  Low: "text-emerald-400",
};

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-cyan-400">
            Overview
          </p>

          <h1 className="mt-2 text-3xl font-semibold text-white">
            Security Dashboard
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Graph-enhanced threat monitoring and incident intelligence.
          </p>
        </div>

        <span className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-400">
          Prototype · Simulated Data
        </span>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <div
              key={metric.title}
              className="rounded-xl border border-white/10 bg-[#0d111a] p-5 transition hover:border-cyan-500/20"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">
                  {metric.title}
                </p>

                <div className="rounded-lg bg-cyan-500/10 p-2 text-cyan-400">
                  <Icon size={18} />
                </div>
              </div>

              <div className="mt-5 flex items-end justify-between">
                <h2 className="text-3xl font-semibold text-white">
                  {metric.value}
                </h2>

                <span className="text-xs text-emerald-400">
                  {metric.change}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-[#0d111a] p-6 xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Threat Activity
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Security events over the last 24 hours
              </p>
            </div>
          </div>

          <ThreatActivityChart />
        </div>

        <div className="rounded-xl border border-white/10 bg-[#0d111a] p-6">
          <h2 className="text-sm font-semibold text-white">
            Alert Severity
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Distribution of simulated alerts
          </p>

          <SeverityChart />

          <SeverityLegend />
        </div>
      </div>

      {/* Recent Alerts */}
      <div className="rounded-xl border border-white/10 bg-[#0d111a]">
        <div className="flex items-center justify-between border-b border-white/10 p-6">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Recent Security Alerts
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Latest simulated detections
            </p>
          </div>

          <span className="text-xs text-cyan-400">
            {recentAlerts.length} events
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 text-xs text-slate-500">
                <th className="px-6 py-4 font-medium">Alert</th>
                <th className="px-6 py-4 font-medium">Severity</th>
                <th className="px-6 py-4 font-medium">Source IP</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Time</th>
              </tr>
            </thead>

            <tbody>
              {recentAlerts.map((alert) => (
                <tr
                  key={alert.id}
                  className="border-b border-white/5 transition hover:bg-white/[0.02]"
                >
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-200">
                      {alert.title}
                    </p>

                    <p className="mt-1 text-xs text-slate-600">
                      {alert.id}
                    </p>
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`text-xs font-semibold ${severityStyles[alert.severity]}`}
                    >
                      {alert.severity}
                    </span>
                  </td>

                  <td className="px-6 py-4 font-mono text-xs text-slate-400">
                    {alert.sourceIp}
                  </td>

                  <td className="px-6 py-4 text-xs text-slate-400">
                    {alert.category}
                  </td>

                  <td className="px-6 py-4 text-xs text-slate-400">
                    {alert.status}
                  </td>

                  <td className="px-6 py-4 text-xs text-slate-500">
                    {alert.timestamp}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}