import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { CheckCircle2 } from "lucide-react";

const SNAP_FRAMES = 80;
const BOWL_FRAMES = 80;
const TOTAL_FRAMES = SNAP_FRAMES + BOWL_FRAMES;
const KEYFRAME_STRIDE = 6;
const CONCURRENCY = 6;
const STAGE_BG = "#f5f6f0";
const DESKTOP_BP = 1024;

// Exact macro math synced to HeroScene3D (Goal: 2,000 kcal)
const DAILY_GOAL = 2000;
const BEFORE = { kcal: 900, p: 70, c: 119, f: 16 };
const MEAL = { kcal: 460, p: 40, c: 21, f: 24 };
const GOALS = { p: 150, c: 200, f: 65 };

const CALLOUTS = [
  {
    step: "01",
    title: "Snap any meal",
    description: "A single photo starts it all.",
    scrollTo: 0.14,
  },
  {
    step: "02",
    title: "Instant macro breakdown",
    description: "Calories, protein, carbs, and fats estimated in seconds.",
    scrollTo: 0.56,
  },
  {
    step: "03",
    title: "Synced to your daily ring",
    description: "Every entry updates your targets automatically.",
    scrollTo: 0.9,
  },
] as const;

// Coordinates inside the original 1280x720 bowl frame
const INGREDIENT_PINS = [
  {
    id: "salmon",
    label: "Salmon",
    macro: "P 34g",
    dotColor: "var(--color-protein)",
    dotX: 430,
    dotY: 196,
    labelX: 255,
    labelY: 120,
    align: "left" as const,
  },
  {
    id: "rice",
    label: "Rice",
    macro: "C 18g",
    dotColor: "var(--color-carbs)",
    dotX: 822,
    dotY: 198,
    labelX: 985,
    labelY: 120,
    align: "right" as const,
  },
  {
    id: "avocado",
    label: "Avocado",
    macro: "F 15g",
    dotColor: "var(--color-fats)",
    dotX: 416,
    dotY: 412,
    labelX: 230,
    labelY: 500,
    align: "left" as const,
  },
  {
    id: "edamame",
    label: "Edamame",
    macro: "P 6g",
    dotColor: "var(--color-protein)",
    dotX: 816,
    dotY: 412,
    labelX: 990,
    labelY: 500,
    align: "right" as const,
  },
] as const;

type FrameRect = { dx: number; dy: number; dw: number; dh: number };

function frameSrc(globalIdx: number): string {
  if (globalIdx < SNAP_FRAMES) {
    return `/frames/snap_${String(globalIdx + 1).padStart(4, "0")}.jpg`;
  }
  const bowlNum = globalIdx - SNAP_FRAMES + 1;
  return `/frames/bowl_${String(bowlNum).padStart(4, "0")}.jpg`;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function activeBeatForProgress(progress: number): number {
  if (progress < 0.33) return 0;
  if (progress < 0.7) return 1;
  return 2;
}

export function MealScrollShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>(
    Array.from({ length: TOTAL_FRAMES }, () => null)
  );
  const renderStateRef = useRef({
    snapIdx: 0,
    bowlIdx: 0,
    blend: 0,
    key: "",
  });
  const rafRef = useRef<number | null>(null);

  const [activeBeat, setActiveBeat] = useState(0);
  const [loadedPct, setLoadedPct] = useState(0);
  const [ringT, setRingT] = useState(0);
  const [bowlRectCss, setBowlRectCss] = useState<FrameRect | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 30,
    restDelta: 0.0005,
  });

  const barScaleX = useTransform(smoothProgress, [0, 1], [0, 1]);
  const railScaleY = useTransform(smoothProgress, [0, 1], [0, 1]);

  // Subtle camera shutter flash right at Scene 1 -> Scene 2 transition
  const shutterOpacity = useTransform(smoothProgress, [0.295, 0.325, 0.36], [0, 0.65, 0]);

  // Gentle left-side scrim during Beat 01 zoom so left editorial text stays razor-sharp
  const leftScrimOpacity = useTransform(smoothProgress, [0, 0.3, 0.4], [0.78, 0.92, 0.25]);

  // Beat 02 floating ingredient leader lines & labels
  const pinsOpacity = useTransform(smoothProgress, [0.5, 0.56, 0.68, 0.73], [0, 1, 1, 0]);

  // Beat 03: full-bleed canvas gently fades into clean #f5f6f0 while Daily Ring blooms on right
  const canvasOpacity = useTransform(smoothProgress, [0.71, 0.79], [1, 0]);
  const ringPanelOpacity = useTransform(smoothProgress, [0.72, 0.8], [0, 1]);
  const ringPanelY = useTransform(smoothProgress, [0.72, 0.8], [20, 0]);

  const jumpToBeat = (fraction: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
    window.scrollTo({ top: top + scrollable * fraction, behavior: "smooth" });
  };

  const findNearestInRange = useCallback((target: number, start: number, end: number): number => {
    const frames = framesRef.current;
    const clamped = Math.min(end, Math.max(start, target));
    if (frames[clamped]) return clamped;
    const span = end - start;
    for (let offset = 1; offset <= span; offset++) {
      const lo = clamped - offset;
      if (lo >= start && frames[lo]) return lo;
      const hi = clamped + offset;
      if (hi <= end && frames[hi]) return hi;
    }
    return -1;
  }, []);

  // Draw Scene 1 (snap_*) strictly edge-to-edge covering 100% of viewport with zero seams or blur
  const drawSnapFullBleed = useCallback(
    (ctx: CanvasRenderingContext2D, img: HTMLImageElement, cw: number, ch: number, alpha: number) => {
      if (alpha <= 0 || !img.complete || img.naturalWidth === 0) return;
      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      // Anchor slightly right on desktop so the woman & bowl sit cleanly on the right
      const anchorX = cw / Math.min(window.devicePixelRatio || 1, 2) >= DESKTOP_BP ? 0.65 : 0.58;
      const dx = (cw - dw) * anchorX;
      const dy = (ch - dh) * 0.48;
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.globalAlpha = 1;
    },
    []
  );

  // Draw Scene 2 (bowl_*) edge-to-edge shifted right on desktop, extending its own edge columns seamlessly
  const drawBowlSeamless = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      img: HTMLImageElement,
      cw: number,
      ch: number,
      alpha: number,
      dpr: number
    ): FrameRect | null => {
      if (alpha <= 0 || !img.complete || img.naturalWidth === 0) return null;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const cssW = cw / dpr;
      const isDesktop = cssW >= DESKTOP_BP;

      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      // Shift bowl cleanly to the right side on desktop so left 3-point rail sits in open studio space
      const dx = isDesktop ? Math.round((cw - dw) / 2 + cw * 0.14) : (cw - dw) / 2;
      const dy = (ch - dh) / 2;

      ctx.globalAlpha = alpha;
      // Seamlessly extend left & right studio edge columns (zero color mismatch, zero blur, zero box!)
      if (dx > 0) {
        ctx.drawImage(img, 0, 0, 4, ih, 0, dy, dx + 2, dh);
      }
      if (dx + dw < cw) {
        ctx.drawImage(img, iw - 4, 0, 4, ih, dx + dw - 2, dy, cw - (dx + dw) + 2, dh);
      }
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.globalAlpha = 1;

      return { dx: dx / dpr, dy: dy / dpr, dw: dw / dpr, dh: dh / dpr };
    },
    []
  );

  const scheduleRender = useCallback(
    (force = false) => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const { snapIdx, bowlIdx, blend } = renderStateRef.current;
        const resolvedSnap = findNearestInRange(snapIdx, 0, SNAP_FRAMES - 1);
        const resolvedBowl = findNearestInRange(SNAP_FRAMES + bowlIdx, SNAP_FRAMES, TOTAL_FRAMES - 1);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const nextKey = `${resolvedSnap}:${resolvedBowl}:${blend.toFixed(2)}:${canvas.width}x${canvas.height}`;
        if (!force && nextKey === renderStateRef.current.key) return;
        renderStateRef.current.key = nextKey;

        const cw = canvas.width;
        const ch = canvas.height;
        ctx.fillStyle = STAGE_BG;
        ctx.fillRect(0, 0, cw, ch);

        if (blend <= 0.001 && resolvedSnap !== -1) {
          const img = framesRef.current[resolvedSnap];
          if (img) drawSnapFullBleed(ctx, img, cw, ch, 1);
        } else if (blend >= 0.999 && resolvedBowl !== -1) {
          const img = framesRef.current[resolvedBowl];
          if (img) {
            const rect = drawBowlSeamless(ctx, img, cw, ch, 1, dpr);
            if (rect) {
              setBowlRectCss((prev) =>
                prev &&
                Math.abs(prev.dx - rect.dx) < 1 &&
                Math.abs(prev.dw - rect.dw) < 1 &&
                Math.abs(prev.dh - rect.dh) < 1
                  ? prev
                  : rect
              );
            }
          }
        } else {
          if (resolvedSnap !== -1) {
            const imgA = framesRef.current[resolvedSnap];
            if (imgA) drawSnapFullBleed(ctx, imgA, cw, ch, 1);
          }
          if (resolvedBowl !== -1) {
            const imgB = framesRef.current[resolvedBowl];
            if (imgB) {
              const rect = drawBowlSeamless(ctx, imgB, cw, ch, blend, dpr);
              if (rect) {
                setBowlRectCss((prev) =>
                  prev && Math.abs(prev.dx - rect.dx) < 1 && Math.abs(prev.dw - rect.dw) < 1
                    ? prev
                    : rect
                );
              }
            }
          }
        }
      });
    },
    [drawBowlSeamless, drawSnapFullBleed, findNearestInRange]
  );

  // Sync canvas dimensions to full viewport container & DPR (<= 2x)
  useEffect(() => {
    if (prefersReducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.round(rect.width * dpr);
      const nextH = Math.round(rect.height * dpr);
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
        renderStateRef.current.key = "";
        scheduleRender(true);
      }
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [prefersReducedMotion, scheduleRender]);

  // Prioritized progressive preloader: scene endpoints first, keyframes second, fill remaining
  useEffect(() => {
    if (prefersReducedMotion) return;
    let cancelled = false;
    let loaded = 0;

    const ordered: number[] = [];
    const seen = new Set<number>();
    const push = (idx: number) => {
      if (idx >= 0 && idx < TOTAL_FRAMES && !seen.has(idx)) {
        seen.add(idx);
        ordered.push(idx);
      }
    };

    push(0);
    push(SNAP_FRAMES - 1);
    push(SNAP_FRAMES);
    push(TOTAL_FRAMES - 1);
    for (let i = 0; i < TOTAL_FRAMES; i += KEYFRAME_STRIDE) push(i);
    for (let i = 0; i < TOTAL_FRAMES; i++) push(i);

    let cursor = 0;

    const loadOne = (idx: number): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled) return resolve();
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          if (!cancelled) {
            framesRef.current[idx] = img;
            loaded += 1;
            if (loaded === 1 || loaded % 16 === 0 || loaded === TOTAL_FRAMES) {
              setLoadedPct(Math.round((loaded / TOTAL_FRAMES) * 100));
            }
            if (idx === 0 || loaded <= 4 || renderStateRef.current.key === "") {
              scheduleRender(true);
            } else {
              scheduleRender(false);
            }
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = frameSrc(idx);
      });

    const worker = async () => {
      while (!cancelled && cursor < ordered.length) {
        await loadOne(ordered[cursor++]);
      }
    };

    for (let w = 0; w < CONCURRENCY; w++) {
      void worker();
    }

    return () => {
      cancelled = true;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [prefersReducedMotion, scheduleRender]);

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    if (prefersReducedMotion) return;
    const p = clamp01(latest);

    const snapT = clamp01(p / 0.33);
    const bowlT = clamp01((p - 0.33) / 0.37);
    const blend = clamp01((p - 0.31) / 0.04);

    renderStateRef.current.snapIdx = Math.round(snapT * (SNAP_FRAMES - 1));
    renderStateRef.current.bowlIdx = Math.round(bowlT * (BOWL_FRAMES - 1));
    renderStateRef.current.blend = blend;
    scheduleRender();

    const beat = activeBeatForProgress(p);
    setActiveBeat((prev) => (prev === beat ? prev : beat));

    const nextRingT = clamp01((p - 0.74) / 0.2);
    setRingT((prev) => (Math.abs(prev - nextRingT) > 0.01 ? nextRingT : prev));
  });

  if (prefersReducedMotion) {
    return (
      <section className="border-t border-border/60 bg-[#f5f6f0] dark:bg-background text-[#0f172a] dark:text-foreground py-16 sm:py-24 transition-colors">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <StaticStep
            imgSrc={frameSrc(24)}
            alt="Person snapping a photo of a healthy salmon bowl"
            step="01"
            title={CALLOUTS[0].title}
            description={CALLOUTS[0].description}
          />
          <StaticStep
            imgSrc={frameSrc(TOTAL_FRAMES - 1)}
            alt="Exploded view of a salmon bowl with floating ingredients"
            step="02"
            title={CALLOUTS[1].title}
            description={CALLOUTS[1].description}
          />
          <div className="border-t border-black/15 dark:border-border pt-5 flex flex-col justify-between">
            <DailyRingPreview t={1} />
            <div className="mt-5 pt-4 border-t border-black/10 dark:border-border/70">
              <span className="font-mono text-xs font-semibold text-calorie">03</span>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-[#0f172a] dark:text-foreground">
                {CALLOUTS[2].title}
              </h3>
              <p className="mt-1 text-sm text-[#475569] dark:text-muted-foreground">{CALLOUTS[2].description}</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const currentBeat = CALLOUTS[activeBeat];

  return (
    <section
      ref={sectionRef}
      aria-label="Interactive meal tracking scroll story"
      className="relative h-[380svh] sm:h-[410svh] border-t border-border/60 bg-[#f5f6f0] dark:bg-background text-[#0f172a] dark:text-foreground transition-colors"
    >
      {/* Full-bleed sticky viewport — fills 100% of screen behind the transparent navbar */}
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#f5f6f0] dark:bg-background transition-colors">
        {/* SINGLE shared live scroll-scrubbed canvas:
            - Mobile/Tablet (< lg): full-width edge-to-edge top strip inside centered flex stack
            - Desktop (lg+): full-screen 100% edge-to-edge background layer behind left 3-point rail */}
        <div className="relative z-10 h-full flex flex-col justify-center pt-14 lg:pt-0 lg:block">
          <motion.div
            style={{ opacity: canvasOpacity }}
            className={`relative w-full aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:absolute lg:inset-0 lg:w-full lg:h-full transition-[filter] duration-300 dark:brightness-[0.68] dark:contrast-[1.08] dark:saturate-[1.12] ${
              activeBeat === 2 ? "hidden lg:block" : "block"
            }`}
            aria-hidden="true"
          >
            <canvas ref={canvasRef} className="block w-full h-full" />
          </motion.div>

          {/* Dark-mode atmospheric blend so video transitions seamlessly into dark page sections */}
          <div
            aria-hidden="true"
            className="hidden dark:block pointer-events-none absolute inset-0 bg-gradient-to-b from-background/70 via-transparent to-background/85 lg:z-[5]"
          />

          {/* Subtle wide left-side scrim so left text stays crisp in both light and dark modes */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: leftScrimOpacity }}
            className="hidden lg:block pointer-events-none absolute inset-y-0 left-0 w-[56%] bg-gradient-to-r from-[#f5f6f0] via-[#f5f6f0]/75 to-transparent dark:from-background dark:via-background/88 dark:to-transparent z-[6]"
          />

          {/* Subtle camera shutter flash between Scene 1 (snap) and Scene 2 (exploded bowl) */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: shutterOpacity }}
            className="pointer-events-none absolute inset-0 bg-[#f5f6f0] dark:bg-background z-20"
          />

          {/* Top hairline progress track spanning the entire section width */}
          <div className="absolute inset-x-0 top-0 h-[2px] bg-black/5 dark:bg-white/10 z-30">
            <motion.div
              style={{ scaleX: barScaleX }}
              className="h-full origin-left bg-calorie"
            />
          </div>

          {/* Beat 02 live SVG leader lines & macro labels anchored to exact ingredient positions */}
          {bowlRectCss && (
            <motion.div
              style={{
                opacity: pinsOpacity,
                left: bowlRectCss.dx,
                top: bowlRectCss.dy,
                width: bowlRectCss.dw,
                height: bowlRectCss.dh,
              }}
              className="hidden lg:block pointer-events-none absolute z-10"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 1280 720"
                className="h-full w-full block text-black/30 dark:text-white/40"
                preserveAspectRatio="none"
              >
                {INGREDIENT_PINS.map((pin) => (
                  <g key={pin.id}>
                    <line
                      x1={pin.labelX}
                      y1={pin.labelY}
                      x2={pin.dotX}
                      y2={pin.dotY}
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                    <circle
                      cx={pin.dotX}
                      cy={pin.dotY}
                      r="5.5"
                      fill={pin.dotColor}
                      className="stroke-[#f5f6f0] dark:stroke-[var(--color-background)]"
                      strokeWidth="2"
                    />
                  </g>
                ))}
              </svg>

              {INGREDIENT_PINS.map((pin) => {
                const leftPct = (pin.labelX / 1280) * 100;
                const topPct = (pin.labelY / 720) * 100;
                return (
                  <div
                    key={pin.id}
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      transform:
                        pin.align === "left"
                          ? "translate(-100%, -50%) translateX(-8px)"
                          : "translate(0%, -50%) translateX(8px)",
                    }}
                    className="absolute flex items-center gap-1.5 text-xs whitespace-nowrap"
                  >
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ background: pin.dotColor }}
                    />
                    <span className="font-semibold text-[#0f172a] dark:text-foreground drop-shadow-[0_1px_6px_rgba(0,0,0,0.2)] dark:drop-shadow-[0_1px_8px_rgba(0,0,0,0.75)]">
                      {pin.label}
                    </span>
                    <span className="font-semibold tabular-nums text-[#475569] dark:text-foreground/80 dark:drop-shadow-[0_1px_8px_rgba(0,0,0,0.75)]">
                      {pin.macro}
                    </span>
                  </div>
                );
              })}

              <div
                style={{ left: "50%", top: "9%", transform: "translate(-50%, -50%)" }}
                className="absolute flex items-center gap-2 text-xs whitespace-nowrap"
              >
                <span className="font-semibold text-[#0f172a] dark:text-foreground dark:drop-shadow-[0_1px_8px_rgba(0,0,0,0.8)]">
                  Salmon Bowl
                </span>
                <span className="text-black/25 dark:text-white/35">&middot;</span>
                <span className="font-bold tabular-nums text-calorie dark:drop-shadow-[0_1px_8px_rgba(0,0,0,0.8)]">
                  460 kcal
                </span>
              </div>
            </motion.div>
          )}

          {/* DESKTOP SPLIT CONTENT: Left 3-point rail | Right open space for video & Beat 03 ring */}
          <div className="hidden lg:flex relative z-20 h-full mx-auto max-w-6xl px-8 items-center">
            <div className="grid w-full grid-cols-12 items-center gap-10">
              {/* Left column — All 3 points aligned cleanly like the hero copy */}
              <div className="col-span-5">
                <div className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#475569] dark:text-muted-foreground mb-7">
                  <span className="h-px w-6 bg-calorie" aria-hidden="true" />
                  Live walkthrough
                </div>

                <div className="relative pl-6">
                  <div className="absolute left-0 top-1 bottom-1 w-px bg-black/15 dark:bg-white/15" aria-hidden="true">
                    <motion.div
                      style={{ scaleY: railScaleY }}
                      className="h-full w-full origin-top bg-calorie"
                    />
                  </div>

                  <div className="space-y-8">
                    {CALLOUTS.map((item, idx) => {
                      const isActive = idx === activeBeat;
                      const isPast = idx < activeBeat;
                      return (
                        <button
                          key={item.step}
                          type="button"
                          onClick={() => jumpToBeat(item.scrollTo)}
                          className="group block w-full text-left focus:outline-none"
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`font-mono text-xs font-semibold transition-colors duration-300 ${
                                isActive
                                  ? "text-calorie"
                                  : isPast
                                    ? "text-calorie/55"
                                    : "text-[#0f172a]/35 dark:text-foreground/35 group-hover:text-[#0f172a]/65 dark:group-hover:text-foreground/65"
                              }`}
                            >
                              {item.step}
                            </span>
                            {isActive && (
                              <span className="h-px w-5 bg-calorie" aria-hidden="true" />
                            )}
                          </div>
                          <h2
                            className={`mt-1.5 font-display text-2xl xl:text-[1.7rem] font-semibold tracking-tight leading-snug transition-colors duration-300 ${
                              isActive
                                ? "text-[#0f172a] dark:text-foreground"
                                : isPast
                                  ? "text-[#0f172a]/45 dark:text-foreground/45 group-hover:text-[#0f172a]/70 dark:group-hover:text-foreground/75"
                                  : "text-[#0f172a]/30 dark:text-foreground/30 group-hover:text-[#0f172a]/65 dark:group-hover:text-foreground/65"
                            }`}
                          >
                            {item.title}
                          </h2>
                          <p
                            className={`mt-1.5 text-sm leading-relaxed max-w-[34ch] transition-colors duration-300 ${
                              isActive
                                ? "text-[#334155] dark:text-muted-foreground"
                                : "text-[#475569]/45 dark:text-muted-foreground/45 group-hover:text-[#475569]/75 dark:group-hover:text-muted-foreground/75"
                            }`}
                          >
                            {item.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-9 flex items-center gap-4 text-[11px] font-mono text-[#64748b] dark:text-muted-foreground tabular-nums">
                  <span>
                    {currentBeat.step} / 03
                    {loadedPct > 0 && loadedPct < 100 ? ` · ${loadedPct}%` : ""}
                  </span>
                  <span className="uppercase tracking-[0.14em] opacity-80">
                    Scroll to advance
                  </span>
                </div>
              </div>

              {/* Right column — open over Beat 01 & 02 so full-bleed video shines; hosts live Daily Ring in Beat 03 */}
              <div className="col-span-7 flex items-center justify-center">
                <motion.div
                  style={{ opacity: ringPanelOpacity, y: ringPanelY }}
                  className={`w-full max-w-lg ${
                    activeBeat === 2 ? "pointer-events-auto" : "pointer-events-none"
                  }`}
                >
                  <DailyRingPreview t={ringT} />
                </motion.div>
              </div>
            </div>
          </div>

          {/* MOBILE & TABLET (< lg): Live Daily Ring during Beat 03 + active step copy */}
          {activeBeat === 2 && (
            <div className="lg:hidden px-5 sm:px-8">
              <DailyRingPreview t={ringT} />
            </div>
          )}

          <div className="lg:hidden px-5 sm:px-8 pt-6 relative z-10">
            <div className="flex items-center justify-between gap-3 mb-2">
              <span className="font-mono text-[11px] font-semibold text-calorie">
                {currentBeat.step} / 03
              </span>
              <div className="flex items-center gap-1.5">
                {CALLOUTS.map((item, idx) => (
                  <span
                    key={item.step}
                    className={`h-1 transition-all duration-300 ${
                      idx === activeBeat ? "w-6 bg-calorie" : "w-1.5 bg-black/15 dark:bg-white/20"
                    }`}
                  />
                ))}
              </div>
            </div>

            <motion.div
              key={currentBeat.step}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#0f172a] dark:text-foreground leading-tight">
                {currentBeat.title}
              </h2>
              <p className="mt-1.5 text-sm text-[#475569] dark:text-muted-foreground leading-relaxed">
                {currentBeat.description}
              </p>

              {activeBeat === 1 && (
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium tabular-nums text-[#0f172a] dark:text-foreground">
                  <span className="font-bold text-calorie">460 kcal</span>
                  {INGREDIENT_PINS.map((pin) => (
                    <span key={pin.id} className="inline-flex items-center gap-1.5">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ background: pin.dotColor }}
                      />
                      {pin.label} <span className="text-[#475569] dark:text-muted-foreground">{pin.macro}</span>
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

function DailyRingPreview({ t }: { t: number }) {
  const eased = 1 - Math.pow(1 - clamp01(t), 3);
  const consumed = Math.round(BEFORE.kcal + MEAL.kcal * eased);
  const remaining = DAILY_GOAL - consumed;
  const pct = consumed / DAILY_GOAL;

  const p = Math.round(BEFORE.p + MEAL.p * eased);
  const c = Math.round(BEFORE.c + MEAL.c * eased);
  const f = Math.round(BEFORE.f + MEAL.f * eased);

  const size = 190;
  const stroke = 16;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * pct;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-5 sm:gap-7">
      <div className="sm:col-span-5 flex flex-col items-center">
        <div className="relative w-36 sm:w-44 lg:w-48 aspect-square">
          <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full -rotate-90 block">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              className="stroke-black/10 dark:stroke-white/15"
              strokeWidth={stroke}
              fill="none"
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke="var(--color-calorie)"
              strokeWidth={stroke}
              strokeLinecap="round"
              fill="none"
              strokeDasharray={`${dash} ${circ}`}
              style={{
                filter: "drop-shadow(0 0 8px color-mix(in oklab, var(--color-calorie) 42%, transparent))",
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-display text-3xl sm:text-4xl font-bold tabular-nums leading-none text-[#0f172a] dark:text-foreground">
              {remaining}
            </span>
            <span className="mt-1 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748b] dark:text-muted-foreground">
              kcal left
            </span>
          </div>
        </div>
      </div>

      <div className="sm:col-span-7 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-black/10 dark:border-border">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748b] dark:text-muted-foreground">
              Daily total
            </div>
            <div className="font-display text-lg font-bold text-[#0f172a] dark:text-foreground tabular-nums">
              {consumed.toLocaleString()} / {DAILY_GOAL.toLocaleString()} kcal
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803d] dark:text-protein tabular-nums">
            <CheckCircle2 className="h-3.5 w-3.5" />
            +460 kcal
          </span>
        </div>

        <MacroProgressRow label="Protein" value={p} goal={GOALS.p} color="var(--color-protein)" delta="+40g" />
        <MacroProgressRow label="Carbs" value={c} goal={GOALS.c} color="var(--color-carbs)" delta="+21g" />
        <MacroProgressRow label="Fats" value={f} goal={GOALS.f} color="var(--color-fats)" delta="+24g" />
      </div>
    </div>
  );
}

function MacroProgressRow({
  label,
  value,
  goal,
  color,
  delta,
}: {
  label: string;
  value: number;
  goal: number;
  color: string;
  delta: string;
}) {
  const pct = Math.min(100, (value / goal) * 100);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-xs mb-1">
        <span className="font-semibold text-[#0f172a] dark:text-foreground">{label}</span>
        <span className="tabular-nums text-[#475569] dark:text-muted-foreground">
          <strong className="text-[#0f172a] dark:text-foreground">{value}g</strong> / {goal}g{" "}
          <span className="text-[10px] font-semibold text-calorie">{delta}</span>
        </span>
      </div>
      <div className="h-1.5 bg-black/10 dark:bg-white/12 overflow-hidden">
        <div className="h-full" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

function StaticStep({
  imgSrc,
  alt,
  step,
  title,
  description,
}: {
  imgSrc: string;
  alt: string;
  step: string;
  title: string;
  description: string;
}) {
  return (
    <div className="border-t border-black/15 dark:border-border pt-5 flex flex-col">
      <div className="aspect-[16/9] overflow-hidden bg-[#f5f6f0] dark:bg-background">
        <img
          src={imgSrc}
          alt={alt}
          className="h-full w-full object-cover block dark:brightness-[0.75] dark:contrast-[1.06] dark:saturate-[1.1]"
        />
      </div>
      <div className="pt-4">
        <span className="font-mono text-xs font-semibold text-calorie">{step}</span>
        <h3 className="mt-1.5 font-display text-lg font-semibold text-[#0f172a] dark:text-foreground">{title}</h3>
        <p className="mt-1 text-sm text-[#475569] dark:text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
