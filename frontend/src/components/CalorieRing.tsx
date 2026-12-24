import { motion } from "framer-motion";
import { Flame } from "lucide-react";

export function CalorieRing({
  consumed, goal, size = 300, stroke = 22,
}: { consumed: number; goal: number; size?: number; stroke?: number }) {
  const safeConsumed = Math.round(consumed || 0);
  const safeGoal = Math.round(goal || 0);
  const remaining = Math.max(0, safeGoal - safeConsumed);
  const pct = safeGoal > 0 ? Math.min(1, safeConsumed / safeGoal) : 0;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = c * pct;

  return (
    <div className="rounded-3xl bg-card border border-border shadow-[var(--shadow-soft)] p-5 sm:p-7 lg:p-8 flex flex-col items-center justify-center w-full h-full relative">
      <div className="relative w-full max-w-[260px] sm:max-w-[280px] lg:max-w-[300px] aspect-square mx-auto">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full -rotate-90 block">
          <circle
            cx={size / 2} cy={size / 2} r={r}
            stroke="var(--color-input)" strokeWidth={stroke} fill="none"
          />
          <motion.circle
            cx={size / 2} cy={size / 2} r={r}
            stroke="var(--color-calorie)" strokeWidth={stroke} strokeLinecap="round" fill="none"
            strokeDasharray={`${dash} ${c}`}
            initial={{ strokeDasharray: `0 ${c}` }}
            animate={{ strokeDasharray: `${dash} ${c}` }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            style={{ filter: "drop-shadow(0 0 8px rgba(240, 94, 77, 0.4))" }}
          />
          {/* Top Indicator Dot */}
          {pct === 0 && (
            <circle
              cx={size / 2 + r * Math.cos(0)}
              cy={size / 2 + r * Math.sin(0)}
              r={stroke / 2}
              fill="var(--color-calorie)"
            />
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] font-medium text-muted-foreground mb-1">Remaining</span>
          <span className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tabular-nums text-foreground leading-none">{remaining}</span>
          <span className="text-xs sm:text-sm text-muted-foreground mt-2 font-medium tabular-nums">
            {safeConsumed} / {safeGoal} kcal
          </span>
        </div>
      </div>
      <div className="mt-5 sm:mt-6 lg:mt-8 flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground font-medium">
        <Flame className="h-4 w-4 text-calorie shrink-0" />
        <span>kcal remaining</span>
      </div>
    </div>
  );
}
