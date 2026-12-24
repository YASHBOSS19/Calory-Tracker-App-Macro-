import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { API_BASE } from "../lib/api";

type WeightLog = {
  id: number;
  user_id: number;
  log_date: string;
  weight_kg: number;
};

type ChartPoint = WeightLog & {
  x: number;
  y: number;
};

type ChartModel = {
  width: number;
  height: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  points: ChartPoint[];
  yTicks: { value: number; y: number }[];
  xTicks: { x: number; label: string }[];
};

type ProgressViewProps = {
  userId?: number | string;
};

export function ProgressView({ userId }: ProgressViewProps) {
  const [data, setData] = useState<WeightLog[]>([]);
  const [weight, setWeight] = useState<number | "">("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    if (!userId) {
      setData([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get<WeightLog[]>(`${API_BASE}/weight-logs`, {
        params: { user_id: userId },
      });
      setData(response.data);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load progress."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [userId]);

  async function add() {
    if (weight === "" || !userId) return;
    setBusy(true);
    setError(null);
    setMessage(null);

    try {
      await axios.post(`${API_BASE}/weight-logs`, {
        user_id: Number(userId),
        weight_kg: Number(weight),
      });
      setWeight("");
      setMessage("Weight logged");
      await load();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to log weight."));
    } finally {
      setBusy(false);
    }
  }

  const latest = data.at(-1);
  const first = data[0];
  const delta = latest && first ? Number((latest.weight_kg - first.weight_kg).toFixed(1)) : 0;

  return (
    <div className="w-full pt-1 space-y-5 sm:space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Progress</h1>
        <p className="text-sm text-muted-foreground mt-1">Track your weight over time.</p>
      </div>

      {(message || error) && (
        <div
          className={`rounded-2xl border px-4 py-3 text-sm ${
            error
              ? "border-destructive/20 bg-destructive/10 text-destructive"
              : "border-calorie/20 bg-calorie/10 text-foreground"
          }`}
        >
          {error || message}
        </div>
      )}

      <div className="rounded-3xl bg-card border border-border p-4 sm:p-6 shadow-[var(--shadow-soft)]">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Current</div>
            <div className="font-display text-2xl sm:text-3xl font-semibold tabular-nums">
              {latest ? `${formatWeight(latest.weight_kg)} kg` : "-"}
            </div>
          </div>
          {data.length > 1 && (
            <div
              className={`text-sm font-medium ${
                delta < 0 ? "text-protein" : delta > 0 ? "text-calorie" : "text-muted-foreground"
              }`}
            >
              {delta > 0 ? "+" : ""}
              {formatWeight(delta)} kg total
            </div>
          )}
        </div>

        <div className="h-52 sm:h-64 lg:h-72">
          {loading ? (
            <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
              Loading progress...
            </div>
          ) : data.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
              Log your first weight below.
            </div>
          ) : (
            <WeightChart data={data} />
          )}
        </div>
      </div>

      <div className="rounded-2xl bg-card border border-border p-3.5 sm:p-4 flex flex-col sm:flex-row gap-2.5 shadow-[var(--shadow-soft)]">
        <input
          type="number"
          min={30}
          max={300}
          step="0.1"
          placeholder="New weight (kg)"
          value={weight}
          onChange={(e) => setWeight(e.target.value === "" ? "" : Number(e.target.value))}
          className="min-w-0 flex-1 rounded-xl border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-calorie/50"
        />
        <button
          type="button"
          onClick={add}
          disabled={busy || weight === ""}
          className="w-full sm:w-auto rounded-full bg-calorie px-6 py-3 sm:py-0 text-sm font-medium text-calorie-foreground hover:opacity-90 disabled:opacity-50 shrink-0"
        >
          {busy ? "Logging..." : "Log"}
        </button>
      </div>
    </div>
  );
}

function WeightChart({ data }: { data: WeightLog[] }) {
  const chart = useMemo(() => makeChart(data), [data]);
  const [activePoint, setActivePoint] = useState<ChartPoint | null>(null);
  const tooltipWidth = 132;
  const tooltipHeight = 48;
  const tooltipX = activePoint
    ? clamp(activePoint.x - tooltipWidth / 2, chart.left, chart.width - chart.right - tooltipWidth)
    : 0;
  const tooltipY = activePoint
    ? Math.max(chart.top, activePoint.y - tooltipHeight - 12)
    : 0;

  return (
    <svg
      viewBox="0 0 640 220"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Weight progress chart"
      className="h-full w-full block"
      onPointerLeave={() => setActivePoint(null)}
    >
      {chart.yTicks.map((tick) => (
        <g key={tick.value}>
          <line
            x1={chart.left}
            x2={chart.width - chart.right}
            y1={tick.y}
            y2={tick.y}
            stroke="var(--color-border)"
            strokeDasharray="3 3"
          />
          <text x={chart.left - 10} y={tick.y + 4} textAnchor="end" fontSize="11" fill="var(--color-muted-foreground)">
            {formatWeight(tick.value)}
          </text>
        </g>
      ))}

      <line
        x1={chart.left}
        x2={chart.left}
        y1={chart.top}
        y2={chart.height - chart.bottom}
        stroke="var(--color-border)"
      />
      <line
        x1={chart.left}
        x2={chart.width - chart.right}
        y1={chart.height - chart.bottom}
        y2={chart.height - chart.bottom}
        stroke="var(--color-border)"
      />

      {chart.points.length > 1 && (
        <polyline points={chart.points.map((point) => `${point.x},${point.y}`).join(" ")} fill="none" stroke="var(--color-calorie)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      )}

      {activePoint && (
        <line
          x1={activePoint.x}
          x2={activePoint.x}
          y1={chart.top}
          y2={chart.height - chart.bottom}
          stroke="var(--color-calorie)"
          strokeOpacity="0.35"
          strokeDasharray="4 4"
        />
      )}

      {chart.points.map((point) => (
        <g
          key={point.id}
          onPointerEnter={() => setActivePoint(point)}
          onPointerMove={() => setActivePoint(point)}
          onPointerDown={() => setActivePoint(point)}
          onFocus={() => setActivePoint(point)}
          onBlur={() => setActivePoint(null)}
          tabIndex={0}
          className="cursor-pointer outline-none"
        >
          <circle cx={point.x} cy={point.y} r="14" fill="transparent" />
          <circle
            cx={point.x}
            cy={point.y}
            r={activePoint?.id === point.id ? "6" : "4"}
            fill="var(--color-calorie)"
            stroke="var(--color-card)"
            strokeWidth="2"
          />
        </g>
      ))}

      {activePoint && (
        <g pointerEvents="none">
          <rect
            x={tooltipX}
            y={tooltipY}
            width={tooltipWidth}
            height={tooltipHeight}
            rx="12"
            fill="var(--color-card)"
            stroke="var(--color-border)"
          />
          <text x={tooltipX + 12} y={tooltipY + 20} fontSize="12" fontWeight="600" fill="var(--color-foreground)">
            {formatWeight(activePoint.weight_kg)} kg
          </text>
          <text x={tooltipX + 12} y={tooltipY + 36} fontSize="11" fill="var(--color-muted-foreground)">
            {formatDate(activePoint.log_date)}
          </text>
        </g>
      )}

      {chart.xTicks.map((tick) => (
        <text key={tick.label} x={tick.x} y={chart.height - 8} textAnchor="middle" fontSize="11" fill="var(--color-muted-foreground)">
          {tick.label}
        </text>
      ))}
    </svg>
  );
}

function makeChart(data: WeightLog[]): ChartModel {
  const width = 640;
  const height = 220;
  const left = 42;
  const right = 16;
  const top = 14;
  const bottom = 32;
  const values = data.map((item) => item.weight_kg);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(max - min, 1);
  const yMin = min - range * 0.15;
  const yMax = max + range * 0.15;
  const innerWidth = width - left - right;
  const innerHeight = height - top - bottom;

  const points = data.map((item, index) => {
    const x = data.length === 1 ? left + innerWidth / 2 : left + (index / (data.length - 1)) * innerWidth;
    const y = top + ((yMax - item.weight_kg) / (yMax - yMin)) * innerHeight;
    return { ...item, x, y };
  });

  const yTicks = Array.from({ length: 5 }, (_, index) => {
    const value = yMax - ((yMax - yMin) / 4) * index;
    const y = top + ((yMax - value) / (yMax - yMin)) * innerHeight;
    return { value, y };
  });

  const tickIndexes = data.length <= 3
    ? data.map((_, index) => index)
    : Array.from(new Set([0, Math.floor((data.length - 1) / 2), data.length - 1]));
  const xTicks = tickIndexes.map((index) => ({
    x: points[index].x,
    label: data[index].log_date.slice(5),
  }));

  return { width, height, left, right, top, bottom, points, yTicks, xTicks };
}

function formatWeight(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function formatDate(date: string) {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function getErrorMessage(err: unknown, fallback: string) {
  if (!axios.isAxiosError(err)) return fallback;
  const detail = err.response?.data?.detail;
  return typeof detail === "string" ? detail : fallback;
}
