"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { threatActivity } from "@/data/dashboard";

export default function ThreatActivityChart() {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={threatActivity}
          margin={{
            top: 10,
            right: 10,
            left: -20,
            bottom: 0,
          }}
        >
          <defs>
            <linearGradient
              id="eventsGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="#06b6d4"
                stopOpacity={0.3}
              />

              <stop
                offset="100%"
                stopColor="#06b6d4"
                stopOpacity={0}
              />
            </linearGradient>
          </defs>

          <CartesianGrid
            stroke="#1e293b"
            strokeDasharray="3 3"
            vertical={false}
          />

          <XAxis
            dataKey="time"
            stroke="#64748b"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11 }}
          />

          <YAxis
            stroke="#64748b"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11 }}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: "#0d111a",
              border: "1px solid #263244",
              borderRadius: "8px",
              color: "#e2e8f0",
            }}
          />

          <Area
            type="monotone"
            dataKey="events"
            stroke="#06b6d4"
            strokeWidth={2}
            fill="url(#eventsGradient)"
            name="Events"
          />

          <Area
            type="monotone"
            dataKey="threats"
            stroke="#f97316"
            strokeWidth={2}
            fill="transparent"
            name="Threats"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}