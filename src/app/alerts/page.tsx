"use client";

import { useEffect, useMemo, useState } from "react";

import {
  AlertTriangle,
  Search,
  SlidersHorizontal,
  X,
  Clock,
  Network,
  Server,
  ShieldAlert,
} from "lucide-react";

import { recentAlerts } from "@/data/dashboard";

import type {
  SecurityAlert,
  Severity,
  AlertStatus,
} from "@/types/security";

const severityStyles: Record<Severity, string> = {
  Critical:
    "border-red-500/20 bg-red-500/10 text-red-400",

  High:
    "border-orange-500/20 bg-orange-500/10 text-orange-400",

  Medium:
    "border-yellow-500/20 bg-yellow-500/10 text-yellow-400",

  Low:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
};

const statusStyles: Record<AlertStatus, string> = {
  Open: "text-cyan-400",

  Investigating: "text-orange-400",

  Resolved: "text-emerald-400",
};

export default function AlertsPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const [severityFilter, setSeverityFilter] =
    useState<Severity | "All">("All");

  const [statusFilter, setStatusFilter] =
    useState<AlertStatus | "All">("All");

  const [selectedAlert, setSelectedAlert] =
    useState<SecurityAlert | null>(null);
    useEffect(() => {
        const recordId = new URLSearchParams(
            window.location.search
        ).get("record");

        if (!recordId) return;

        const matchingAlert = recentAlerts.find(
            (alert) => alert.id === recordId
        );

        if (!matchingAlert) return;

        const timer = window.setTimeout(() => {
            setSearchQuery(recordId);
            setSelectedAlert(matchingAlert);
        }, 0);

        return () => window.clearTimeout(timer);
        }, []);

  const filteredAlerts = useMemo(() => {
    return recentAlerts.filter((alert) => {
      const query = searchQuery.toLowerCase();

      const matchesSearch =
        alert.title.toLowerCase().includes(query) ||
        alert.id.toLowerCase().includes(query) ||
        alert.sourceIp.toLowerCase().includes(query) ||
        alert.destinationIp.toLowerCase().includes(query) ||
        alert.category.toLowerCase().includes(query);

      const matchesSeverity =
        severityFilter === "All" ||
        alert.severity === severityFilter;

      const matchesStatus =
        statusFilter === "All" ||
        alert.status === statusFilter;

      return (
        matchesSearch &&
        matchesSeverity &&
        matchesStatus
      );
    });
  }, [searchQuery, severityFilter, statusFilter]);

  const criticalCount = recentAlerts.filter(
    (alert) => alert.severity === "Critical",
  ).length;

  const openCount = recentAlerts.filter(
    (alert) => alert.status === "Open",
  ).length;

  const investigatingCount = recentAlerts.filter(
    (alert) => alert.status === "Investigating",
  ).length;

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-cyan-400">
            Security Operations
          </p>

          <h1 className="mt-2 text-3xl font-semibold text-white">
            Security Alerts
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Review, filter, and investigate security detections.
          </p>
        </div>

        <span className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-400">
          Prototype · Simulated Data
        </span>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          title="Critical Alerts"
          value={criticalCount}
          icon={ShieldAlert}
          color="text-red-400"
        />

        <SummaryCard
          title="Open Alerts"
          value={openCount}
          icon={AlertTriangle}
          color="text-cyan-400"
        />

        <SummaryCard
          title="Under Investigation"
          value={investigatingCount}
          icon={Clock}
          color="text-orange-400"
        />
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-white/10 bg-[#0d111a] p-5">
        <div className="flex flex-wrap items-center gap-4">
          {/* Search */}
          <div className="relative min-w-[220px] flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
              placeholder="Search alerts, IPs, categories..."
              className="w-full rounded-lg border border-white/10 bg-[#080b11] py-2.5 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-500/40"
            />
          </div>

          {/* Severity Filter */}
          <div className="flex items-center gap-2">
            <SlidersHorizontal
              size={16}
              className="text-slate-500"
            />

            <select
              value={severityFilter}
              onChange={(event) =>
                setSeverityFilter(
                  event.target.value as Severity | "All",
                )
              }
              className="rounded-lg border border-white/10 bg-[#080b11] px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-cyan-500/40"
            >
              <option value="All">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as AlertStatus | "All",
              )
            }
            className="rounded-lg border border-white/10 bg-[#080b11] px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-cyan-500/40"
          >
            <option value="All">All Statuses</option>
            <option value="Open">Open</option>
            <option value="Investigating">Investigating</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <span className="text-slate-300">
              {filteredAlerts.length}
            </span>{" "}
            of {recentAlerts.length} alerts
          </p>

          {(searchQuery ||
            severityFilter !== "All" ||
            statusFilter !== "All") && (
            <button
              onClick={() => {
                setSearchQuery("");
                setSeverityFilter("All");
                setStatusFilter("All");
              }}
              className="text-xs text-cyan-400 transition hover:text-cyan-300"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Alerts Table */}
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0d111a]">
        <div className="flex items-center justify-between border-b border-white/10 p-6">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Alert Registry
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Select an alert to inspect its details.
            </p>
          </div>

          <span className="text-xs text-cyan-400">
            {filteredAlerts.length} results
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 text-xs text-slate-500">
                <th className="px-6 py-4 font-medium">
                  Alert
                </th>

                <th className="px-6 py-4 font-medium">
                  Severity
                </th>

                <th className="px-6 py-4 font-medium">
                  Source IP
                </th>

                <th className="px-6 py-4 font-medium">
                  Category
                </th>

                <th className="px-6 py-4 font-medium">
                  Status
                </th>

                <th className="px-6 py-4 font-medium">
                  Time
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredAlerts.map((alert) => (
                <tr
                  key={alert.id}
                  onClick={() => setSelectedAlert(alert)}
                  className={`cursor-pointer border-b border-white/5 transition hover:bg-white/[0.03] ${
                    selectedAlert?.id === alert.id
                      ? "bg-cyan-500/[0.04]"
                      : ""
                  }`}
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
                      className={`rounded-md border px-2 py-1 text-xs font-medium ${severityStyles[alert.severity]}`}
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

                  <td className="px-6 py-4">
                    <span
                      className={`text-xs font-medium ${statusStyles[alert.status]}`}
                    >
                      {alert.status}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-xs text-slate-500">
                    {alert.timestamp}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredAlerts.length === 0 && (
            <div className="p-12 text-center">
              <Search
                size={28}
                className="mx-auto text-slate-700"
              />

              <p className="mt-4 text-sm text-slate-400">
                No alerts match your filters.
              </p>

              <p className="mt-1 text-xs text-slate-600">
                Try changing your search or filter settings.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Alert Details Panel */}
      {selectedAlert && (
        <AlertDetails
          alert={selectedAlert}
          onClose={() => setSelectedAlert(null)}
        />
      )}
    </div>
  );
}

function SummaryCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string;
  value: number;
  icon: typeof AlertTriangle;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#0d111a] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">
          {title}
        </p>

        <Icon size={18} className={color} />
      </div>

      <p className="mt-4 text-3xl font-semibold text-white">
        {value}
      </p>
    </div>
  );
}

function AlertDetails({
  alert,
  onClose,
}: {
  alert: SecurityAlert;
  onClose: () => void;
}) {
  return (
    <div className="rounded-xl border border-cyan-500/20 bg-[#0d111a]">
      <div className="flex items-center justify-between border-b border-white/10 p-6">
        <div>
          <p className="text-xs uppercase tracking-wider text-cyan-400">
            Alert Details
          </p>

          <h2 className="mt-2 text-lg font-semibold text-white">
            {alert.title}
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            {alert.id}
          </p>
        </div>

        <button
          onClick={onClose}
          className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
          aria-label="Close alert details"
        >
          <X size={18} />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
        {/* Severity */}
        <DetailItem label="Severity">
          <span
            className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-medium ${severityStyles[alert.severity]}`}
          >
            {alert.severity}
          </span>
        </DetailItem>

        {/* Status */}
        <DetailItem label="Status">
          <span className={statusStyles[alert.status]}>
            {alert.status}
          </span>
        </DetailItem>

        {/* Source */}
        <DetailItem label="Source Address">
          <div className="flex items-center gap-2 font-mono text-sm text-slate-300">
            <Network size={15} className="text-cyan-400" />
            {alert.sourceIp}
          </div>
        </DetailItem>

        {/* Destination */}
        <DetailItem label="Destination Address">
          <div className="flex items-center gap-2 font-mono text-sm text-slate-300">
            <Server size={15} className="text-cyan-400" />
            {alert.destinationIp}
          </div>
        </DetailItem>

        {/* Category */}
        <DetailItem label="Detection Category">
          <span className="text-sm text-slate-300">
            {alert.category}
          </span>
        </DetailItem>

        {/* Timestamp */}
        <DetailItem label="Detection Time">
          <span className="text-sm text-slate-300">
            {alert.timestamp}
          </span>
        </DetailItem>
      </div>

      {/* Prototype Notice */}
      <div className="border-t border-white/10 p-6">
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
          <p className="text-xs font-medium text-amber-400">
            Simulated Detection
          </p>

          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            This alert is generated from prototype data. Real detection
            evidence, graph relationships, and GNN inference results
            will be integrated during backend development.
          </p>
        </div>
      </div>
    </div>
  );
}

function DetailItem({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-2 text-xs text-slate-500">
        {label}
      </p>

      {children}
    </div>
  );
}