"use client";

import {
  Activity,
  Bell,
  BookOpen,
  BrainCircuit,
  ChartNoAxesCombined,
  CircleDot,
  Database,
  FileSearch,
  GitBranch,
  LayoutDashboard,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Workflow,
} from "lucide-react";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      {
        name: "Dashboard",
        href: "/",
        icon: LayoutDashboard,
      },
      {
        name: "Alerts",
        href: "/alerts",
        icon: Bell,
      },
      {
        name: "Incidents",
        href: "/incidents",
        icon: ShieldAlert,
      },
    ],
  },
  {
    title: "INTELLIGENCE",
    items: [
      {
        name: "Graph Explorer",
        href: "/graph",
        icon: GitBranch,
      },
      {
        name: "GNN Intelligence",
        href: "/intelligence",
        icon: BrainCircuit,
      },
      {
        name: "Investigation",
        href: "/investigation",
        icon: FileSearch,
      },
      {
        name: "System Event Monitor",
        href: "/monitoring",
        icon: Activity,
    },
    ],
  },
  {
    title: "PROJECT OVERVIEW",
    items: [
        {
            name: "Architecture",
            href: "/architecture",
            icon: Workflow,
        },
        {
            name: "Research Overview",
            href: "/research",
            icon: BookOpen,
        },
        {
            name: "Dataset & Threat Intelligence",
            href: "/datasets",
            icon: Database,
        },
        {
            name: "Detection Rules",
            href: "/detections",
            icon: ShieldCheck,
        },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-white/10 bg-[#0b0e14]">
      {/* Brand */}
      <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <Shield size={22} />
        </div>

        <div>
          <h1 className="text-sm font-bold tracking-wide text-white">
            SENTINEL
          </h1>

          <p className="text-xs text-slate-500">
            Graph Intelligence SIEM
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-6">
        {navigation.map((section) => (
          <div key={section.title}>
            <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.2em] text-slate-500">
              {section.title}
            </p>

            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;

                const isActive = pathname === item.href;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all ${
                      isActive
                        ? "bg-cyan-500/10 text-cyan-400"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <Icon size={18} />

                    <span>{item.name}</span>

                    {isActive && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-400" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* System Status */}
      <div className="border-t border-white/10 p-4">
        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
          <div className="flex items-center gap-2">
            <CircleDot size={14} className="text-emerald-400" />

            <span className="text-xs font-medium text-emerald-400">
              Demo Environment
            </span>
          </div>

          <p className="mt-2 text-[11px] text-slate-500">
            Simulated security telemetry
          </p>
        </div>
      </div>
    </aside>
  );
}