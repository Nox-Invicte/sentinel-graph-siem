"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import {
  Activity,
  Bell,
  Search,
  X,
  CheckCheck,
  AlertTriangle,
  ShieldAlert,
  Info,
} from "lucide-react";

import { searchIndex } from "@/data/search-index";
import type { SearchRecord } from "@/data/search-index";

// Navigation pages
const searchItems = [
  {
    title: "Dashboard",
    description: "Security overview and system metrics",
    href: "/",
    keywords: "overview metrics home",
  },
  {
    title: "Alerts",
    description: "Security alerts and threat indicators",
    href: "/alerts",
    keywords: "security threats severity",
  },
  {
    title: "Incidents",
    description: "Incident management and response",
    href: "/incidents",
    keywords: "investigation response cases",
  },
  {
    title: "Graph Explorer",
    description: "Explore the security knowledge graph",
    href: "/graph",
    keywords: "nodes edges relationships graph",
  },
  {
    title: "GNN Intelligence",
    description: "Graph-based threat intelligence",
    href: "/intelligence",
    keywords: "gnn model machine learning",
  },
  {
    title: "Investigation",
    description: "Investigate security incidents",
    href: "/investigation",
    keywords: "analyst evidence timeline",
  },
  {
    title: "System Event Monitor",
    description: "View simulated system events",
    href: "/monitoring",
    keywords: "telemetry logs events monitoring",
  },
  {
    title: "Architecture",
    description: "System architecture and components",
    href: "/architecture",
    keywords: "design pipeline components",
  },
  {
    title: "Research Overview",
    description: "Research objectives and methodology",
    href: "/research",
    keywords: "academic objectives methodology",
  },
  {
    title: "Dataset & Threat Intelligence",
    description: "Dataset and threat intelligence overview",
    href: "/datasets",
    keywords: "data dataset mitre intelligence",
  },
  {
    title: "Detection Rules",
    description: "Illustrative detection concepts",
    href: "/detections",
    keywords: "rules detection mitre attack",
  },
];

type Notification = {
  id: number;
  title: string;
  description: string;
  time: string;
  href: string;
  type: "alert" | "incident" | "info";
  read: boolean;
};

const initialNotifications: Notification[] = [
  {
    id: 1,
    title: "Critical alert detected",
    description: "Review the Alerts workspace.",
    time: "Recently",
    href: "/alerts",
    type: "alert",
    read: false,
  },
  {
    id: 2,
    title: "Incident requires review",
    description: "Open the Incident workspace.",
    time: "Recently",
    href: "/incidents",
    type: "incident",
    read: false,
  },
  {
    id: 3,
    title: "System event activity",
    description: "Explore simulated system events.",
    time: "Earlier",
    href: "/monitoring",
    type: "info",
    read: true,
  },
];

export default function Header() {
  const router = useRouter();

  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifications, setNotifications] =
    useState<Notification[]>(initialNotifications);

  const searchRef = useRef<HTMLInputElement>(null);

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Search navigation pages
  const filteredSearchItems = searchItems.filter((item) => {
    const searchableText =
      `${item.title} ${item.description} ${item.keywords}`.toLowerCase();

    return searchableText.includes(normalizedQuery);
  });

  // Search indexed alerts, incidents and graph entities
  const filteredRecords: SearchRecord[] = searchIndex.filter((record) => {
    const searchableText = [
      record.id,
      record.title,
      record.description,
      ...record.keywords,
    ]
      .join(" ")
      .toLowerCase();

    return (
      normalizedQuery.length > 0 &&
      searchableText.includes(normalizedQuery)
    );
  });

  function openSearch() {
    setSearchOpen(true);
    setNotificationOpen(false);
  }

  function closeSearch() {
    setSearchOpen(false);
    setSearchQuery("");
  }

  function navigateTo(href: string) {
    closeSearch();
    setNotificationOpen(false);
    router.push(href);
  }

  function markNotificationAsRead(id: number) {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    );
  }

  function markAllAsRead() {
    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  }

  function handleNotificationClick(notification: Notification) {
    markNotificationAsRead(notification.id);
    navigateTo(notification.href);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        openSearch();
      }

      if (event.key === "Escape") {
        closeSearch();
        setNotificationOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      searchRef.current?.focus();
    }
  }, [searchOpen]);

  function getNotificationIcon(type: Notification["type"]) {
    if (type === "alert") {
      return <AlertTriangle size={16} className="text-red-400" />;
    }

    if (type === "incident") {
      return <ShieldAlert size={16} className="text-amber-400" />;
    }

    return <Info size={16} className="text-cyan-400" />;
  }

  return (
    <header className="relative z-40 flex h-20 items-center justify-between border-b border-white/10 bg-[#0b0e14]/80 px-8 backdrop-blur-xl">
      {/* Left */}
      <div>
        <p className="text-xs text-slate-500">
          Security Operations Center
        </p>

        <h2 className="mt-1 text-sm font-semibold text-white">
          Threat Monitoring Workspace
        </h2>
      </div>

      {/* Right */}
      <div className="flex items-center gap-5">
        {/* Environment Status */}
        <div className="hidden items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-3 py-1.5 sm:flex">
          <Activity size={14} className="text-emerald-400" />

          <span className="text-xs text-emerald-400">
            System Online
          </span>
        </div>

        {/* Search */}
        <button
          onClick={openSearch}
          className="rounded-lg border border-white/10 p-2.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
          aria-label="Search"
          title="Search (Ctrl + K)"
        >
          <Search size={18} />
        </button>

        {/* Notifications */}
        <button
          onClick={() => {
            setNotificationOpen((current) => !current);
            setSearchOpen(false);
          }}
          className="relative rounded-lg border border-white/10 p-2.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
          aria-label="Notifications"
          aria-expanded={notificationOpen}
        >
          <Bell size={18} />

          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </button>

        {/* User */}
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-cyan-500/20 bg-cyan-500/10 text-xs font-semibold text-cyan-400">
          SOC
        </div>
      </div>

      {/* Search Panel */}
      {searchOpen && (
        <div className="absolute right-8 top-[calc(100%+12px)] w-[min(420px,calc(100vw-32px))] overflow-hidden rounded-xl border border-white/10 bg-[#111722] shadow-2xl">
          {/* Search Input */}
          <div className="flex items-center gap-3 border-b border-white/10 px-4">
            <Search size={18} className="text-slate-400" />

            <input
              ref={searchRef}
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search alerts, incidents, IPs..."
              className="h-12 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />

            <button
              onClick={closeSearch}
              className="rounded p-1 text-slate-500 hover:bg-white/5 hover:text-white"
              aria-label="Close search"
            >
              <X size={16} />
            </button>
          </div>

          {/* Search Results */}
          <div className="max-h-96 overflow-y-auto p-2">
            {normalizedQuery.length === 0 ? (
              <>
                <p className="px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                  Navigation
                </p>

                {searchItems.map((item) => (
                  <button
                    key={item.href}
                    onClick={() => navigateTo(item.href)}
                    className="flex w-full flex-col rounded-lg px-3 py-3 text-left transition hover:bg-white/5"
                  >
                    <span className="text-sm font-medium text-slate-200">
                      {item.title}
                    </span>

                    <span className="mt-1 text-xs text-slate-500">
                      {item.description}
                    </span>
                  </button>
                ))}
              </>
            ) : (
              <>
                {/* Record Results */}
                {filteredRecords.length > 0 && (
                  <>
                    <p className="px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                      Security Records
                    </p>

                    {filteredRecords.slice(0, 12).map((record) => (
                      <button
                        key={`${record.category}-${record.id}`}
                        onClick={() => navigateTo(record.href)}
                        className="flex w-full flex-col rounded-lg px-3 py-3 text-left transition hover:bg-white/5"
                      >
                        <div className="flex w-full items-center justify-between gap-3">
                          <span className="text-sm font-medium text-slate-200">
                            {record.title}
                          </span>

                          {record.severity && (
                            <span className="shrink-0 rounded border border-white/10 px-2 py-0.5 text-[10px] text-slate-400">
                              {record.severity}
                            </span>
                          )}
                        </div>

                        <span className="mt-1 text-xs text-slate-500">
                          {record.description}
                        </span>

                        <span className="mt-2 text-[10px] uppercase tracking-wider text-cyan-400">
                          {record.category} · {record.id}
                        </span>
                      </button>
                    ))}
                  </>
                )}

                {/* Navigation Results */}
                {filteredSearchItems.length > 0 && (
                  <>
                    <p className="px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                      Pages
                    </p>

                    {filteredSearchItems.map((item) => (
                      <button
                        key={item.href}
                        onClick={() => navigateTo(item.href)}
                        className="flex w-full flex-col rounded-lg px-3 py-3 text-left transition hover:bg-white/5"
                      >
                        <span className="text-sm font-medium text-slate-200">
                          {item.title}
                        </span>

                        <span className="mt-1 text-xs text-slate-500">
                          {item.description}
                        </span>
                      </button>
                    ))}
                  </>
                )}

                {/* Empty State */}
                {filteredRecords.length === 0 &&
                  filteredSearchItems.length === 0 && (
                    <div className="px-3 py-8 text-center">
                      <p className="text-sm text-slate-400">
                        No matching results found
                      </p>

                      <p className="mt-1 text-xs text-slate-600">
                        Try an alert ID, incident ID, IP address or keyword
                      </p>
                    </div>
                  )}
              </>
            )}
          </div>

          {/* Search Footer */}
          <div className="border-t border-white/10 px-4 py-2">
            <p className="text-[10px] text-slate-500">
              Press ESC to close
            </p>
          </div>
        </div>
      )}

      {/* Notification Panel */}
      {notificationOpen && (
        <div className="absolute right-8 top-[calc(100%+12px)] w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-xl border border-white/10 bg-[#111722] shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Notifications
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                {unreadCount} unread
              </p>
            </div>

            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="flex items-center gap-1.5 text-xs text-cyan-400 transition hover:text-cyan-300"
              >
                <CheckCheck size={14} />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifications.length > 0 ? (
              notifications.map((notification) => (
                <button
                  key={notification.id}
                  onClick={() =>
                    handleNotificationClick(notification)
                  }
                  className={`flex w-full gap-3 border-b border-white/5 px-4 py-4 text-left transition hover:bg-white/5 ${
                    notification.read ? "opacity-60" : ""
                  }`}
                >
                  <div className="mt-0.5">
                    {getNotificationIcon(notification.type)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-medium text-slate-200">
                        {notification.title}
                      </p>

                      {!notification.read && (
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                      )}
                    </div>

                    <p className="mt-1 text-xs text-slate-500">
                      {notification.description}
                    </p>

                    <p className="mt-2 text-[10px] text-slate-600">
                      {notification.time}
                    </p>
                  </div>
                </button>
              ))
            ) : (
              <div className="px-4 py-10 text-center">
                <Bell
                  size={24}
                  className="mx-auto text-slate-600"
                />

                <p className="mt-3 text-sm text-slate-400">
                  You&apos;re all caught up
                </p>
              </div>
            )}
          </div>

          <div className="border-t border-white/10 px-4 py-2">
            <p className="text-[10px] text-slate-500">
              Simulated notifications · Backend integration pending
            </p>
          </div>
        </div>
      )}
    </header>
  );
}