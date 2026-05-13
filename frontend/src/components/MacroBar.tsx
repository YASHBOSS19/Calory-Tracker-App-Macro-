import { motion } from "framer-motion";

export function MacroBar({
  label, value, goal, color,
}: { label: string; value: number; goal: number; color: "protein" | "carbs" | "fats" }) {
  const pct = goal > 0 ? Math.min(1, value / goal) : 0;
  return (
    <div className="rounded-[2rem] bg-card p-6 shadow-[var(--shadow-soft)] border border-border flex flex-col justify-center">
      <div className="flex items-center justify-between mb-3">
        <span className="text-base font-semibold text-foreground">{label}</span>
        <span className="text-sm font-medium text-muted-foreground tabular-nums">
          {Math.round(value)} / {goal} g
        </span>
      </div>
      <div className="h-2.5 rounded-full bg-input overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: `var(--color-${color})` }}
          initial={{ width: 0 }}
          animate={{ width: `${pct * 100}%` }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
