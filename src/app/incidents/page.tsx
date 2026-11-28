"use client";

import { useEffect, useState } from "react";

import {
  ShieldAlert,
  Activity,
  Network,
  Clock,
  X,
  Target,
  Server,
  GitBranch,
} from "lucide-react";

import { incidents } from "@/data/incidents";

import type {
  SecurityIncident,
  Severity,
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

const statusStyles: Record<string, string> = {
  Open: "text-cyan-400",
  Investigating: "text-orange-400",
  Contained: "text-yellow-400",
  Resolved: "text-emerald-400",
};

export default function IncidentsPage() {
  const [selectedIncident, setSelectedIncident] =
    useState<SecurityIncident | null>(null);
    useEffect(() => {
        const recordId = new URLSearchParams(window.location.search).get("record");

        if (!recordId) return;

        const matchingIncident = incidents.find(
            (incident) => incident.id === recordId
        );

        if (matchingIncident) {
            const timer = setTimeout(() => {
            setSelectedIncident(matchingIncident);
            }, 0);

            return () => clearTimeout(timer);
        }
        }, []);

  const criticalCount = incidents.filter(
    (incident) => incident.severity === "Critical",
  ).length;

  const investigatingCount = incidents.filter(
    (incident) => incident.status === "Investigating",
  ).length;

  const totalAlerts = incidents.reduce(
    (total, incident) =>
      total + incident.relatedAlertIds.length,
    0,
  );

  return (
    <div className="space-y-8">
      {/* Heading */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-cyan-400">
            Correlation & Response
          </p>

          <h1 className="mt-2 text-3xl font-semibold text-white">
            Security Incidents
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Correlated security events grouped into incident-level investigations.
          </p>
        </div>

        <span className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-400">
          Prototype · Simulated Correlation
        </span>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          title="Total Incidents"
          value={incidents.length}
          icon={ShieldAlert}
          color="text-cyan-400"
        />

        <SummaryCard
          title="Critical Incidents"
          value={criticalCount}
          icon={Activity}
          color="text-red-400"
        />

        <SummaryCard
          title="Alerts Correlated"
          value={totalAlerts}
          icon={Network}
          color="text-violet-400"
        />
      </div>

      {/* Incident Registry */}
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0d111a]">
        <div className="flex items-center justify-between border-b border-white/10 p-6">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Incident Registry
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Select an incident to inspect its correlation details.
            </p>
          </div>

          <span className="text-xs text-cyan-400">
            {incidents.length} incidents
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 text-xs text-slate-500">
                <th className="px-6 py-4 font-medium">
                  Incident
                </th>

                <th className="px-6 py-4 font-medium">
                  Severity
                </th>

                <th className="px-6 py-4 font-medium">
                  Assets
                </th>

                <th className="px-6 py-4 font-medium">
                  Related Alerts
                </th>

                <th className="px-6 py-4 font-medium">
                  Confidence
                </th>

                <th className="px-6 py-4 font-medium">
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {incidents.map((incident) => (
                <tr
                  key={incident.id}
                  onClick={() => setSelectedIncident(incident)}
                  className={`cursor-pointer border-b border-white/5 transition hover:bg-white/[0.03] ${
                    selectedIncident?.id === incident.id
                      ? "bg-cyan-500/[0.04]"
                      : ""
                  }`}
                >
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-200">
                      {incident.title}
                    </p>

                    <p className="mt-1 text-xs text-slate-600">
                      {incident.id}
                    </p>
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`rounded-md border px-2 py-1 text-xs font-medium ${severityStyles[incident.severity]}`}
                    >
                      {incident.severity}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-xs text-slate-400">
                    {incident.affectedAssets.length} assets
                  </td>

                  <td className="px-6 py-4 text-xs text-slate-400">
                    {incident.relatedAlertIds.length} alerts
                  </td>

                  <td className="px-6 py-4">
                    <span className="font-mono text-xs text-cyan-400">
                      {incident.correlationConfidence}%
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`text-xs font-medium ${statusStyles[incident.status]}`}
                    >
                      {incident.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Incident Details */}
      {selectedIncident && (
        <IncidentDetails
          incident={selectedIncident}
          onClose={() => setSelectedIncident(null)}
        />
      )}

      {/* Correlation Explanation */}
      <div className="rounded-xl border border-violet-500/20 bg-violet-500/[0.03] p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-lg bg-violet-500/10 p-3 text-violet-400">
            <GitBranch size={20} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white">
              Graph-Based Incident Correlation
            </h2>

            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
              The proposed system will correlate alerts using relationships
              between entities such as hosts, users, IP addresses, processes,
              and network connections. A graph neural network may contribute
              contextual risk scores and relationship intelligence to the
              correlation process.
            </p>

            <p className="mt-3 text-xs text-violet-400">
              Current view uses manually prepared demonstration records.
            </p>
          </div>
        </div>
      </div>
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
  icon: typeof ShieldAlert;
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

function IncidentDetails({
  incident,
  onClose,
}: {
  incident: SecurityIncident;
  onClose: () => void;
}) {
  return (
    <div className="rounded-xl border border-violet-500/20 bg-[#0d111a]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 p-6">
        <div>
          <p className="text-xs uppercase tracking-wider text-violet-400">
            Incident Investigation
          </p>

          <h2 className="mt-2 text-lg font-semibold text-white">
            {incident.title}
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            {incident.id}
          </p>
        </div>

        <button
          onClick={onClose}
          className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
          aria-label="Close incident details"
        >
          <X size={18} />
        </button>
      </div>

      {/* Description */}
      <div className="border-b border-white/10 p-6">
        <p className="text-xs text-slate-500">
          Incident Description
        </p>

        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          {incident.description}
        </p>
      </div>

      {/* Details */}
      <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
        <DetailItem label="Severity">
          <span
            className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-medium ${severityStyles[incident.severity]}`}
          >
            {incident.severity}
          </span>
        </DetailItem>

        <DetailItem label="Status">
          <span className={statusStyles[incident.status]}>
            {incident.status}
          </span>
        </DetailItem>

        <DetailItem label="Correlation Confidence">
          <span className="font-mono text-sm text-cyan-400">
            {incident.correlationConfidence}%
          </span>
        </DetailItem>

        <DetailItem label="Attack Technique">
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <Target size={15} className="text-violet-400" />
            {incident.attackTechnique}
          </div>
        </DetailItem>

        <DetailItem label="First Observed">
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <Clock size={15} className="text-slate-500" />
            {incident.firstSeen}
          </div>
        </DetailItem>

        <DetailItem label="Last Observed">
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <Clock size={15} className="text-slate-500" />
            {incident.lastSeen}
          </div>
        </DetailItem>
      </div>

      {/* Affected Assets */}
      <div className="border-t border-white/10 p-6">
        <p className="mb-4 text-xs font-medium text-slate-500">
          Affected Assets
        </p>

        <div className="flex flex-wrap gap-2">
          {incident.affectedAssets.map((asset) => (
            <span
              key={asset}
              className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-xs text-slate-300"
            >
              <Server size={13} className="text-cyan-400" />
              {asset}
            </span>
          ))}
        </div>
      </div>

      {/* Related Alerts */}
      <div className="border-t border-white/10 p-6">
        <p className="mb-4 text-xs font-medium text-slate-500">
          Related Alerts
        </p>

        <div className="flex flex-wrap gap-2">
          {incident.relatedAlertIds.map((alertId) => (
            <span
              key={alertId}
              className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 px-3 py-2 font-mono text-xs text-cyan-400"
            >
              {alertId}
            </span>
          ))}
        </div>
      </div>

      {/* Prototype Notice */}
      <div className="border-t border-white/10 p-6">
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
          <p className="text-xs font-medium text-amber-400">
            Simulated Correlation Result
          </p>

          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            The confidence score and alert relationships are demonstration
            values. They are not generated by a trained GNN or a live
            correlation engine.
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