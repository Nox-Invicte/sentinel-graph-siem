"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  Search,
  Filter,
  Terminal,
  ShieldAlert,
  Network,
  Cpu,
  Server,
  Clock,
  ChevronDown,
  ExternalLink,
  RefreshCw,
} from "lucide-react";

type Severity = "Critical" | "High" | "Medium" | "Low";

type EventCategory =
  | "Authentication"
  | "Network"
  | "Process"
  | "System";

type SecurityEvent = {
  id: string;
  timestamp: string;
  severity: Severity;
  category: EventCategory;
  source: string;
  eventType: string;
  description: string;
  sourceIp?: string;
  destinationIp?: string;
  hostname: string;
  status: "New" | "Investigating" | "Resolved";
};

const mockEvents: SecurityEvent[] = [
  {
    id: "EVT-001",
    timestamp: "2026-11-28 10:42:18",
    severity: "Critical",
    category: "Network",
    source: "Network Monitor",
    eventType: "Suspicious Outbound Connection",
    description:
      "Unusual outbound connection detected from a workstation to an unfamiliar external endpoint.",
    sourceIp: "192.168.1.24",
    destinationIp: "203.0.113.45",
    hostname: "WORKSTATION-24",
    status: "New",
  },
  {
    id: "EVT-002",
    timestamp: "2026-11-28 10:41:52",
    severity: "High",
    category: "Authentication",
    source: "Authentication Service",
    eventType: "Repeated Login Failures",
    description:
      "Multiple unsuccessful authentication attempts observed for the same account.",
    sourceIp: "192.168.1.87",
    hostname: "AUTH-SERVER",
    status: "Investigating",
  },
  {
    id: "EVT-003",
    timestamp: "2026-11-28 10:40:31",
    severity: "Medium",
    category: "Process",
    source: "Endpoint Monitor",
    eventType: "Unusual Process Execution",
    description:
      "A process was launched with command-line arguments requiring further review.",
    hostname: "WORKSTATION-12",
    status: "New",
  },
  {
    id: "EVT-004",
    timestamp: "2026-11-28 10:39:09",
    severity: "Low",
    category: "System",
    source: "System Logger",
    eventType: "Service Configuration Changed",
    description:
      "A system service configuration was modified. No malicious activity has been confirmed.",
    hostname: "SERVER-03",
    status: "Resolved",
  },
  {
    id: "EVT-005",
    timestamp: "2026-11-28 10:37:44",
    severity: "High",
    category: "Network",
    source: "Network Monitor",
    eventType: "Unusual Port Activity",
    description:
      "Unexpected communication observed on a port not commonly used by the host.",
    sourceIp: "192.168.1.52",
    destinationIp: "192.168.1.10",
    hostname: "WORKSTATION-52",
    status: "Investigating",
  },
  {
    id: "EVT-006",
    timestamp: "2026-11-28 10:35:20",
    severity: "Medium",
    category: "Authentication",
    source: "Authentication Service",
    eventType: "New Login Location",
    description:
      "An authentication event originated from a location not previously associated with the account.",
    sourceIp: "192.168.1.106",
    hostname: "AUTH-SERVER",
    status: "New",
  },
  {
    id: "EVT-007",
    timestamp: "2026-11-28 10:33:15",
    severity: "Low",
    category: "System",
    source: "System Logger",
    eventType: "Scheduled Task Executed",
    description:
      "A scheduled task completed execution successfully.",
    hostname: "SERVER-02",
    status: "Resolved",
  },
];

const severityStyles: Record<Severity, string> = {
  Critical: "border-red-500/30 bg-red-500/10 text-red-400",
  High: "border-orange-500/30 bg-orange-500/10 text-orange-400",
  Medium: "border-yellow-500/30 bg-yellow-500/10 text-yellow-400",
  Low: "border-cyan-500/30 bg-cyan-500/10 text-cyan-400",
};

const categoryIcons: Record<EventCategory, typeof Activity> = {
  Authentication: ShieldAlert,
  Network: Network,
  Process: Cpu,
  System: Server,
};

export default function MonitoringPage() {
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [selectedEvent, setSelectedEvent] =
    useState<SecurityEvent | null>(null);

  const filteredEvents = useMemo(() => {
    return mockEvents.filter((event) => {
      const matchesSearch =
        event.id.toLowerCase().includes(search.toLowerCase()) ||
        event.eventType.toLowerCase().includes(search.toLowerCase()) ||
        event.hostname.toLowerCase().includes(search.toLowerCase()) ||
        event.description.toLowerCase().includes(search.toLowerCase());

      const matchesSeverity =
        severityFilter === "All" ||
        event.severity === severityFilter;

      const matchesCategory =
        categoryFilter === "All" ||
        event.category === categoryFilter;

      return matchesSearch && matchesSeverity && matchesCategory;
    });
  }, [search, severityFilter, categoryFilter]);

  const criticalCount = mockEvents.filter(
    (event) => event.severity === "Critical",
  ).length;

  const highCount = mockEvents.filter(
    (event) => event.severity === "High",
  ).length;

  const unresolvedCount = mockEvents.filter(
    (event) => event.status !== "Resolved",
  ).length;

  return (
    <main className="space-y-8 p-6 md:p-8">
      {/* Header */}
      <section>
        <div className="mb-3 flex items-center gap-2 text-sm text-cyan-400">
          <Activity size={16} />
          <span>Security Operations</span>
        </div>

        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              System Event Monitor
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              Monitor, filter, and investigate security events across
              connected systems.
            </p>
          </div>

          <span className="w-fit rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-400">
            Simulated Telemetry
          </span>
        </div>
      </section>

      {/* Metrics */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Total Events",
            value: mockEvents.length,
            icon: Activity,
          },
          {
            label: "Critical Events",
            value: criticalCount,
            icon: ShieldAlert,
          },
          {
            label: "High Severity",
            value: highCount,
            icon: Network,
          },
          {
            label: "Unresolved",
            value: unresolvedCount,
            icon: Clock,
          },
        ].map((metric) => {
          const Icon = metric.icon;

          return (
            <div
              key={metric.label}
              className="rounded-xl border border-white/10 bg-slate-900/50 p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">
                  {metric.label}
                </span>

                <Icon size={18} className="text-cyan-400" />
              </div>

              <p className="mt-3 text-2xl font-bold text-white">
                {metric.value}
              </p>
            </div>
          );
        })}
      </section>

      {/* Event Table */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/50">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-semibold text-white">
              Security Event Stream
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {filteredEvents.length} events displayed
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {/* Search */}
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search events..."
                className="w-full rounded-lg border border-white/10 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-500/40 sm:w-56"
              />
            </div>

            {/* Severity Filter */}
            <div className="relative">
              <Filter
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <select
                value={severityFilter}
                onChange={(event) => setSeverityFilter(event.target.value)}
                className="w-full appearance-none rounded-lg border border-white/10 bg-slate-950 py-2.5 pl-9 pr-8 text-sm text-slate-300 outline-none focus:border-cyan-500/40 sm:w-40"
              >
                <option value="All">All Severities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>

              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="w-full appearance-none rounded-lg border border-white/10 bg-slate-950 py-2.5 pl-3 pr-8 text-sm text-slate-300 outline-none focus:border-cyan-500/40 sm:w-44"
              >
                <option value="All">All Categories</option>
                <option value="Authentication">Authentication</option>
                <option value="Network">Network</option>
                <option value="Process">Process</option>
                <option value="System">System</option>
              </select>

              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-white/10 bg-white/[0.02]">
              <tr className="text-xs uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4 font-medium">Event</th>
                <th className="px-5 py-4 font-medium">Severity</th>
                <th className="px-5 py-4 font-medium">Category</th>
                <th className="px-5 py-4 font-medium">Source</th>
                <th className="px-5 py-4 font-medium">Timestamp</th>
                <th className="px-5 py-4 font-medium">Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredEvents.map((event) => {
                const Icon = categoryIcons[event.category];

                return (
                  <tr
                    key={event.id}
                    onClick={() => setSelectedEvent(event)}
                    className="cursor-pointer border-b border-white/5 transition hover:bg-white/[0.03]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-400">
                          <Icon size={16} />
                        </div>

                        <div>
                          <p className="font-medium text-slate-200">
                            {event.eventType}
                          </p>

                          <p className="mt-1 font-mono text-xs text-slate-500">
                            {event.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-md border px-2 py-1 text-xs ${
                          severityStyles[event.severity]
                        }`}
                      >
                        {event.severity}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-slate-400">
                      {event.category}
                    </td>

                    <td className="px-5 py-4 text-slate-400">
                      {event.hostname}
                    </td>

                    <td className="px-5 py-4 font-mono text-xs text-slate-500">
                      {event.timestamp}
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-xs text-slate-400">
                        {event.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredEvents.length === 0 && (
            <div className="p-12 text-center">
              <Search
                size={24}
                className="mx-auto mb-3 text-slate-600"
              />

              <p className="font-medium text-slate-300">
                No events found
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Try adjusting your search or filters.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Event Details */}
      {selectedEvent && (
        <section className="rounded-2xl border border-cyan-500/20 bg-slate-900/70 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-cyan-400">
                {selectedEvent.id}
              </p>

              <h2 className="mt-2 text-xl font-semibold text-white">
                {selectedEvent.eventType}
              </h2>
            </div>

            <button
              onClick={() => setSelectedEvent(null)}
              className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-400 transition hover:bg-white/5 hover:text-white"
            >
              Close
            </button>
          </div>

          <p className="mt-4 text-sm leading-6 text-slate-400">
            {selectedEvent.description}
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs text-slate-500">Hostname</p>
              <p className="mt-1 text-sm text-slate-200">
                {selectedEvent.hostname}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Source IP</p>
              <p className="mt-1 font-mono text-sm text-slate-200">
                {selectedEvent.sourceIp ?? "N/A"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Destination IP</p>
              <p className="mt-1 font-mono text-sm text-slate-200">
                {selectedEvent.destinationIp ?? "N/A"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Event Source</p>
              <p className="mt-1 text-sm text-slate-200">
                {selectedEvent.source}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3 border-t border-white/10 pt-5">
            <a
              href="/graph"
              className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-400 transition hover:bg-cyan-500/20"
            >
              Explore Security Graph
              <ExternalLink size={14} />
            </a>
          </div>
        </section>
      )}

      {/* Footer Notice */}
      <section className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
        <RefreshCw size={17} className="mt-0.5 shrink-0 text-amber-400" />

        <div>
          <p className="text-sm font-medium text-amber-300">
            Demonstration Event Data
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-400">
            Events are static examples for interface development.
            Live ingestion, event normalization, detection logic,
            and backend integration will be implemented in a later stage.
          </p>
        </div>
      </section>
    </main>
  );
}