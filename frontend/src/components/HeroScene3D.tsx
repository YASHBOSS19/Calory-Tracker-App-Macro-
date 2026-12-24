import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Droplet, Sparkles } from "lucide-react";

const RINGS = [
  { label: "Calories", pct: 0.68, radius: 92, stroke: 11, color: "var(--color-calorie)" },
  { label: "Protein", pct: 0.73, radius: 75, stroke: 10, color: "var(--color-protein)" },
  { label: "Carbs", pct: 0.7, radius: 59, stroke: 9, color: "var(--color-carbs)" },
  { label: "Fats", pct: 0.62, radius: 44, stroke: 8, color: "var(--color-fats)" },
] as const;

const MACRO_SUMMARY = [
  { label: "P", value: "110", goal: "150g", pct: 73, color: "var(--color-protein)" },
  { label: "C", value: "140", goal: "200g", pct: 70, color: "var(--color-carbs)" },
  { label: "F", value: "40", goal: "65g", pct: 62, color: "var(--color-fats)" },
] as const;

export function HeroScene3D() {
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // Normalized pointer coordinates (-0.5 .. 0.5)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const springConfig = { stiffness: 120, damping: 18, mass: 0.6 };
  const smoothX = useSpring(pointerX, springConfig);
  const smoothY = useSpring(pointerY, springConfig);

  // Main 3D rig tilt
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-16, 16]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [13, -13]);

  // Specular light sheen gliding across the frosted glass surface
  const glareX = useTransform(smoothX, [-0.5, 0.5], ["15%", "85%"]);
  const glareY = useTransform(smoothY, [-0.5, 0.5], ["10%", "80%"]);
  const glareBackground = useTransform(
    [glareX, glareY],
    ([x, y]) =>
      `radial-gradient(240px circle at ${x} ${y}, oklch(1 0 0 / 0.28), transparent 65%)`
  );

  // Subtle counter-parallax for floating depth chips
  const chipShiftX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const chipShiftY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);
  const chipShiftNegX = useTransform(smoothX, [-0.5, 0.5], [8, -8]);

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (prefersReducedMotion || event.pointerType === "touch") return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(x);
    pointerY.set(y);
  }

  function handlePointerLeave() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative mx-auto flex w-full max-w-[340px] sm:max-w-[440px] lg:max-w-[500px] items-center justify-center py-6 sm:py-10 select-none"
      style={{ perspective: "1300px" }}
      aria-label="Interactive 3D nutrition ring preview"
    >
      {/* Ambient soft depth glow (flat backdrop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full blur-3xl opacity-55"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, color-mix(in oklab, var(--color-calorie) 24%, transparent), color-mix(in oklab, var(--color-protein) 10%, transparent) 42%, transparent 72%)",
        }}
      />

      {/* Idle breathing wrapper */}
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : {
                y: [0, -8, 0],
              }
        }
        transition={
          prefersReducedMotion
            ? undefined
            : { duration: 6.5, repeat: Infinity, ease: "easeInOut" }
        }
        className="relative w-full max-w-[270px] sm:max-w-[320px] lg:max-w-[340px]"
      >
        {/* Interactive 3D transformed stack */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, rotateX: 20, rotateY: -18, scale: 0.94 }}
          animate={{ opacity: 1, rotateX: 0, rotateY: 0, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full"
          style={{
            rotateX: prefersReducedMotion ? 0 : rotateX,
            rotateY: prefersReducedMotion ? 0 : rotateY,
            transformStyle: "preserve-3d",
          }}
        >
          {/* Back orbital ring tilted in 3D space */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-8 sm:-inset-11 rounded-full border border-border/70"
            style={{
              transform: "translateZ(-46px) rotateX(68deg)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-5 sm:-inset-8"
            style={{ transform: "translateZ(-36px)" }}
          >
            <motion.div
              animate={prefersReducedMotion ? undefined : { rotateZ: 360 }}
              transition={prefersReducedMotion ? undefined : { duration: 36, repeat: Infinity, ease: "linear" }}
              className="h-full w-full rounded-full border border-dashed border-calorie/30"
            />
          </div>

          {/* Ground contact shadow plane */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 -bottom-6 h-12 rounded-full bg-foreground/15 blur-2xl"
            style={{ transform: "translateZ(-50px)" }}
          />

          {/* Extruded physical glass slab 2 (deepest card bevel) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[2rem] border border-border/80 bg-muted/65"
            style={{ transform: "translateZ(-22px) translateY(8px)" }}
          />

          {/* Extruded physical glass slab 1 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[2rem] border border-border bg-card/75 backdrop-blur-md"
            style={{ transform: "translateZ(-11px) translateY(4px)" }}
          />

          {/* Core 3D frosted glass card */}
          <div
            className="relative overflow-hidden rounded-[2rem] border border-border/90 bg-card/90 p-5 sm:p-6 shadow-[0_30px_80px_-28px_oklch(0.18_0.02_250/0.22)] backdrop-blur-2xl"
            style={{ transform: "translateZ(0px)", transformStyle: "preserve-3d" }}
          >
            {/* Dynamic specular glare */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[2rem]"
              style={{ background: glareBackground }}
            />

            {/* Top hairline specular edge */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent dark:via-white/25"
            />

            {/* Card header */}
            <div className="relative flex items-center justify-between mb-3">
              <div>
                <div className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                  Daily balance
                </div>
                <div className="font-display text-sm font-semibold text-foreground mt-0.5">
                  Today
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/80 px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-protein" />
                Live scan
              </div>
            </div>

            {/* Concentric precision nutrition rings */}
            <div className="relative mx-auto w-full max-w-[220px] sm:max-w-[238px] aspect-square my-1">
              <svg viewBox="0 0 220 220" className="h-full w-full -rotate-90 block" aria-hidden="true">
                {RINGS.map((ring, idx) => {
                  const circumference = 2 * Math.PI * ring.radius;
                  const targetDash = circumference * ring.pct;
                  return (
                    <g key={ring.label}>
                      <circle
                        cx="110"
                        cy="110"
                        r={ring.radius}
                        stroke="var(--color-input)"
                        strokeWidth={ring.stroke}
                        fill="none"
                        opacity={0.75}
                      />
                      <motion.circle
                        cx="110"
                        cy="110"
                        r={ring.radius}
                        stroke={ring.color}
                        strokeWidth={ring.stroke}
                        strokeLinecap="round"
                        fill="none"
                        initial={
                          prefersReducedMotion
                            ? { strokeDasharray: `${targetDash} ${circumference}` }
                            : { strokeDasharray: `0 ${circumference}` }
                        }
                        animate={{ strokeDasharray: `${targetDash} ${circumference}` }}
                        transition={{
                          duration: 1.05,
                          delay: 0.2 + idx * 0.1,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={
                          idx === 0
                            ? { filter: "drop-shadow(0 0 6px color-mix(in oklab, var(--color-calorie) 45%, transparent))" }
                            : undefined
                        }
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Center readout */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-3xl sm:text-[2.1rem] font-bold tracking-tight tabular-nums leading-none text-foreground">
                  640
                </span>
                <span className="mt-1 text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                  kcal left
                </span>
              </div>

              {/* Whisper-thin AI scan sweep line inside ring viewport */}
              {!prefersReducedMotion && (
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 h-px bg-gradient-to-r from-transparent via-calorie/65 to-transparent"
                  initial={{ top: "12%", opacity: 0 }}
                  animate={{ top: ["14%", "86%", "14%"], opacity: [0, 0.85, 0] }}
                  transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut", repeatDelay: 1.1 }}
                />
              )}
            </div>

            {/* Compact macro tracks */}
            <div className="relative mt-4 grid grid-cols-3 gap-2.5 pt-3.5 border-t border-border/70">
              {MACRO_SUMMARY.map((macro) => (
                <div key={macro.label} className="min-w-0">
                  <div className="flex items-baseline justify-between gap-1 text-[10px]">
                    <span className="font-semibold text-foreground">{macro.label}</span>
                    <span className="font-medium tabular-nums text-muted-foreground truncate">
                      {macro.value}g
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-input overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: macro.color }}
                      initial={prefersReducedMotion ? { width: `${macro.pct}%` } : { width: 0 }}
                      animate={{ width: `${macro.pct}%` }}
                      transition={{ duration: 0.9, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Floating AI viewfinder corner brackets (plane +38px) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2.5 sm:-inset-3.5 rounded-[2.4rem]"
            style={{ transform: "translateZ(38px)" }}
          >
            <span className="absolute left-0 top-0 h-5 w-5 sm:h-6 sm:w-6 rounded-tl-xl border-l-2 border-t-2 border-calorie/70" />
            <span className="absolute right-0 top-0 h-5 w-5 sm:h-6 sm:w-6 rounded-tr-xl border-r-2 border-t-2 border-calorie/70" />
            <span className="absolute bottom-0 left-0 h-5 w-5 sm:h-6 sm:w-6 rounded-bl-xl border-b-2 border-l-2 border-calorie/70" />
            <span className="absolute bottom-0 right-0 h-5 w-5 sm:h-6 sm:w-6 rounded-br-xl border-b-2 border-r-2 border-calorie/70" />
          </div>

          {/* Floating 3D detected meal chip (top right, plane +68px) */}
          <div
            className="absolute -right-2 sm:-right-10 top-8 sm:top-10"
            style={{ transform: "translateZ(68px)" }}
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
              style={{
                x: prefersReducedMotion ? 0 : chipShiftX,
                y: prefersReducedMotion ? 0 : chipShiftY,
              }}
              className="rounded-2xl border border-border/90 bg-card/90 px-3 py-2 sm:px-3.5 sm:py-2.5 shadow-[0_18px_40px_-14px_oklch(0.18_0.02_250/0.25)] backdrop-blur-xl"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-xl bg-calorie/12 text-calorie">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                <div className="leading-tight">
                  <div className="text-[11px] sm:text-xs font-semibold text-foreground whitespace-nowrap">
                    Salmon Bowl
                  </div>
                  <div className="text-[10px] tabular-nums text-muted-foreground whitespace-nowrap">
                    460 kcal &middot; High
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Floating 3D macro pill (bottom left, plane +76px) */}
          <div
            className="absolute -left-2 sm:-left-11 bottom-12 sm:bottom-14"
            style={{ transform: "translateZ(76px)" }}
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
              style={{
                x: prefersReducedMotion ? 0 : chipShiftNegX,
                y: prefersReducedMotion ? 0 : chipShiftY,
              }}
              className="rounded-2xl border border-border/90 bg-card/90 px-3 py-2 shadow-[0_18px_40px_-14px_oklch(0.18_0.02_250/0.25)] backdrop-blur-xl"
            >
              <div className="flex items-center gap-2.5 text-[10px] sm:text-[11px] font-medium tabular-nums text-foreground whitespace-nowrap">
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-protein" />
                  P 40g
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-carbs" />
                  C 21g
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-fats" />
                  F 24g
                </span>
              </div>
            </motion.div>
          </div>

          {/* Floating 3D hydration pill (top left, plane +52px) */}
          <div
            className="hidden sm:block absolute -left-8 top-4"
            style={{ transform: "translateZ(52px)" }}
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.56, ease: [0.22, 1, 0.36, 1] }}
              style={{
                x: prefersReducedMotion ? 0 : chipShiftNegX,
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/90 bg-card/90 px-3 py-1.5 text-[11px] font-medium tabular-nums text-foreground shadow-[0_16px_36px_-14px_oklch(0.18_0.02_250/0.22)] backdrop-blur-xl"
            >
              <Droplet className="h-3.5 w-3.5 text-water shrink-0" />
              1.5 L
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
