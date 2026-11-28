"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { severityDistribution } from "@/data/dashboard";

const severityColors: Record<string, string> = {
  Critical: "#ef4444",
  High: "#f97316",
  Medium: "#eab308",
  Low: "#22c55e",
};

export default function SeverityChart() {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={severityDistribution}
            dataKey="count"
            nameKey="severity"
            innerRadius={65}
            outerRadius={95}
            paddingAngle={4}
            stroke="none"
          >
            {severityDistribution.map((entry) => (
              <Cell
                key={entry.severity}
                fill={severityColors[entry.severity]}
              />
            ))}
          </Pie>

          <Tooltip
            contentStyle={{
              backgroundColor: "#0d111a",
              border: "1px solid #263244",
              borderRadius: "8px",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}