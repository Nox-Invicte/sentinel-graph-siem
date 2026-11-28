import { severityDistribution } from "@/data/dashboard";

const severityColors: Record<string, string> = {
  Critical: "bg-red-500",
  High: "bg-orange-500",
  Medium: "bg-yellow-500",
  Low: "bg-emerald-500",
};

export default function SeverityLegend() {
  return (
    <div className="space-y-3">
      {severityDistribution.map((item) => (
        <div
          key={item.severity}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <span
              className={`h-2.5 w-2.5 rounded-full ${severityColors[item.severity]}`}
            />

            <span className="text-sm text-slate-400">
              {item.severity}
            </span>
          </div>

          <span className="text-sm font-medium text-white">
            {item.count}
          </span>
        </div>
      ))}
    </div>
  );
}