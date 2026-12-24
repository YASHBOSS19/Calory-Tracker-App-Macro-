import { useEffect, useState } from "react";
import axios from "axios";
import { Flame, Loader2 } from "lucide-react";
import { API_BASE } from "../lib/api";

export type Log = {
  id: number | string;
  name: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fats_g: number;
  image_url?: string;
  log_date?: string;
};

export function MealHistory() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      const response = await axios.get(`${API_BASE}/logs`); // Adjust to your GET endpoint
      setLogs(response.data);
    } catch (error) {
      console.error("Failed to fetch logs", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8 text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="mt-8 mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl font-semibold">Today's Log</h2>
      </div>

      {logs.length === 0 ? (
        <div className="rounded-3xl bg-card border border-border p-8 text-center text-sm text-muted-foreground shadow-[var(--shadow-soft)]">
          No meals logged yet today. <br /> Tap <span className="text-calorie font-medium">Scan Meal</span> to begin.
        </div>
      ) : (
        <ul className="space-y-3">
          {logs.map((l, idx) => (
            <li
              key={l.id || idx}
              className="rounded-2xl bg-card border border-border p-4 shadow-[var(--shadow-soft)] flex items-center gap-4 transition hover:border-calorie/30"
            >
              {l.image_url ? (
                <img src={l.image_url} alt={l.name} className="h-14 w-14 rounded-xl object-cover" />
              ) : (
                <div className="h-14 w-14 rounded-xl bg-muted flex items-center justify-center">
                  <Flame className="h-6 w-6 text-muted-foreground" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-medium truncate text-lg">{l.name || "Unknown Meal"}</span>
                  <span className="font-display tabular-nums font-semibold text-lg">{l.calories} kcal</span>
                </div>
                <div className="text-sm text-muted-foreground mt-0.5 truncate flex items-center gap-3">
                  <span className="text-protein font-medium">P: {Math.round(l.protein_g || 0)}g</span>
                  <span className="text-carbs font-medium">C: {Math.round(l.carbs_g || 0)}g</span>
                  <span className="text-fats font-medium">F: {Math.round(l.fats_g || 0)}g</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
