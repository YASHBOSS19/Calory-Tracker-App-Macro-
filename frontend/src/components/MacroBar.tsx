import { motion } from "framer-motion";

export function MacroBar({
  label, value, goal, color,
}: { label: string; value: number; goal: number; color: "protein" | "carbs" | "fats" }) {
  const pct = goal > 0 ? Math.min(1, value / goal) : 0;
  return (
    <div className="rounded-3xl bg-card p-4 sm:p-5 shadow-[var(--shadow-soft)] border border-border flex flex-col justify-center min-w-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 mb-2.5 sm:mb-3">
        <span className="text-sm sm:text-base font-semibold text-foreground">{label}</span>
        <span className="text-xs sm:text-sm font-medium text-muted-foreground tabular-nums whitespace-nowrap">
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
