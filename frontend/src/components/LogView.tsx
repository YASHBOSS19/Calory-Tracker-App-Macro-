import { useState } from "react";
import axios from "axios";
import { API_BASE } from "../lib/api";

const QUICK_FOODS = [
  { name: "Banana", portion: "1 medium", calories: 105, protein_g: 1.3, carbs_g: 27, fats_g: 0.4 },
  { name: "Chicken breast", portion: "100g cooked", calories: 165, protein_g: 31, carbs_g: 0, fats_g: 3.6 },
  { name: "White rice", portion: "1 cup cooked", calories: 206, protein_g: 4.3, carbs_g: 45, fats_g: 0.4 },
  { name: "Eggs", portion: "2 large", calories: 156, protein_g: 13, carbs_g: 1.1, fats_g: 11 },
  { name: "Avocado", portion: "1/2 medium", calories: 160, protein_g: 2, carbs_g: 9, fats_g: 15 },
  { name: "Greek yogurt", portion: "200g plain", calories: 118, protein_g: 20, carbs_g: 7.2, fats_g: 0.8 },
  { name: "Almonds", portion: "30g (~24 nuts)", calories: 174, protein_g: 6.4, carbs_g: 6.5, fats_g: 15 },
  { name: "Salmon", portion: "100g cooked", calories: 208, protein_g: 22, carbs_g: 0, fats_g: 13 },
  { name: "Oatmeal", portion: "1 cup cooked", calories: 158, protein_g: 6, carbs_g: 27, fats_g: 3.2 },
];

type QuickFood = (typeof QUICK_FOODS)[number];

type LogViewProps = {
  userId?: number | string;
  onLogAdded?: () => void;
};

export function LogView({ userId, onLogAdded }: LogViewProps) {
  const [query, setQuery] = useState("");
  const [name, setName] = useState("");
  const [calories, setCalories] = useState<number | "">("");
  const [protein, setProtein] = useState<number | "">("");
  const [carbs, setCarbs] = useState<number | "">("");
  const [fats, setFats] = useState<number | "">("");
  const [busyFood, setBusyFood] = useState<string | null>(null);
  const [busyCustom, setBusyCustom] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filteredFoods = QUICK_FOODS.filter((food) =>
    food.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  async function quickAdd(food: QuickFood) {
    if (!userId) {
      setError("Please sign in again before adding food.");
      return;
    }

    setBusyFood(food.name);
    setError(null);
    setMessage(null);

    try {
      await saveLog(food);
      setMessage(`Added ${food.name}`);
      onLogAdded?.();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to add food."));
    } finally {
      setBusyFood(null);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || calories === "") return;
    if (!userId) {
      setError("Please sign in again before adding food.");
      return;
    }

    setBusyCustom(true);
    setError(null);
    setMessage(null);

    try {
      await saveLog({
        name: name.trim(),
        portion: "Custom entry",
        calories: Number(calories),
        protein_g: Number(protein || 0),
        carbs_g: Number(carbs || 0),
        fats_g: Number(fats || 0),
      });
      setMessage("Added");
      setName("");
      setCalories("");
      setProtein("");
      setCarbs("");
      setFats("");
      onLogAdded?.();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to add custom entry."));
    } finally {
      setBusyCustom(false);
    }
  }

  async function saveLog(food: QuickFood) {
    await axios.post(`${API_BASE}/logs`, {
      user_id: Number(userId),
      name: food.name,
      portion: food.portion,
      calories: food.calories,
      protein_g: food.protein_g,
      carbs_g: food.carbs_g,
      fats_g: food.fats_g,
    });
  }

  return (
    <div className="w-full pt-1 space-y-6 lg:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Log Food</h1>
        <p className="text-sm text-muted-foreground mt-1">Search common foods or add custom entries.</p>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-7 min-w-0">
          <label htmlFor="search" className="text-sm font-medium">
            Search foods
          </label>
          <input
            id="search"
            placeholder="banana, chicken..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border bg-card px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-calorie/50"
          />

          <ul className="mt-3 space-y-2">
            {filteredFoods.map((food) => (
              <li
                key={food.name}
                className="flex items-center justify-between gap-3 rounded-2xl bg-card border border-border p-3.5 sm:p-4"
              >
                <div className="min-w-0">
                  <div className="font-medium truncate">{food.name}</div>
                  <div className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                    {food.portion} &middot; {food.calories} kcal &middot; P {food.protein_g}g &middot; C {food.carbs_g}g &middot; F{" "}
                    {food.fats_g}g
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => quickAdd(food)}
                  disabled={busyFood !== null}
                  className="shrink-0 rounded-full bg-calorie px-4 py-2 text-xs font-medium text-calorie-foreground hover:opacity-90 disabled:opacity-50"
                >
                  {busyFood === food.name ? "Adding..." : "Add"}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={submit} className="lg:col-span-5 lg:sticky lg:top-8 rounded-3xl bg-card border border-border p-4 sm:p-5 space-y-3 shadow-[var(--shadow-soft)]">
          <div className="font-display text-lg font-semibold">Custom entry</div>
          <input
            placeholder="Food name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-calorie/50"
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 sm:gap-3">
            <input
              placeholder="kcal"
              type="number"
              min={0}
              value={calories}
              onChange={(e) => setCalories(e.target.value === "" ? "" : Number(e.target.value))}
              required
              className="min-w-0 rounded-xl border border-border bg-background px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-calorie/50"
            />
            <input
              placeholder="P (g)"
              type="number"
              min={0}
              step="0.1"
              value={protein}
              onChange={(e) => setProtein(e.target.value === "" ? "" : Number(e.target.value))}
              className="min-w-0 rounded-xl border border-border bg-background px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-calorie/50"
            />
            <input
              placeholder="C (g)"
              type="number"
              min={0}
              step="0.1"
              value={carbs}
              onChange={(e) => setCarbs(e.target.value === "" ? "" : Number(e.target.value))}
              className="min-w-0 rounded-xl border border-border bg-background px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-calorie/50"
            />
            <input
              placeholder="F (g)"
              type="number"
              min={0}
              step="0.1"
              value={fats}
              onChange={(e) => setFats(e.target.value === "" ? "" : Number(e.target.value))}
              className="min-w-0 rounded-xl border border-border bg-background px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-calorie/50"
            />
          </div>
          <button
            type="submit"
            disabled={busyCustom}
            className="w-full rounded-full h-11 bg-calorie text-calorie-foreground font-medium hover:opacity-90 disabled:opacity-50"
          >
            {busyCustom ? "Adding..." : "Add to Log"}
          </button>
        </form>
      </div>
    </div>
  );
}

function getErrorMessage(err: unknown, fallback: string) {
  if (!axios.isAxiosError(err)) return fallback;
  const detail = err.response?.data?.detail;
  return typeof detail === "string" ? detail : fallback;
}
