import { useCallback, useEffect, useRef } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";

const TOTAL_FRAMES = 48;
const KEYFRAME_STRIDE = 4;
const CONCURRENCY = 6;
const HERO_BG = "#f8f9f3";
const DESKTOP_BP = 1024;

type HeroScrollSectionProps = {
  onGetStarted: () => void;
};

function frameSrc(index: number): string {
  return `/frames-hero/hero_${String(index + 1).padStart(4, "0")}.jpg`;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function HeroScrollSection({ onGetStarted }: HeroScrollSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>(
    Array.from({ length: TOTAL_FRAMES }, () => null)
  );
  const stateRef = useRef({ idx: 0, t: 0, key: "" });
  const rafRef = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.0005,
  });

  const cueOpacity = useTransform(smoothProgress, [0, 0.14], [1, 0]);
  const barScaleX = useTransform(smoothProgress, [0, 0.85], [0, 1]);

  const findNearestLoaded = useCallback((target: number): number => {
    const frames = framesRef.current;
    if (frames[target]) return target;
    for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
      const lo = target - offset;
      if (lo >= 0 && frames[lo]) return lo;
      const hi = target + offset;
      if (hi < TOTAL_FRAMES && frames[hi]) return hi;
    }
    return -1;
  }, []);

  const scheduleRender = useCallback(
    (force = false) => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const { idx, t } = stateRef.current;
        const resolved = findNearestLoaded(idx);
        if (resolved === -1) return;
        const img = framesRef.current[resolved];
        if (!img || !img.complete || img.naturalWidth === 0) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cssW = canvas.width / dpr;
        const isDesktop = cssW >= DESKTOP_BP;

        const key = `${resolved}:${t.toFixed(3)}:${canvas.width}x${canvas.height}`;
        if (!force && key === stateRef.current.key) return;
        stateRef.current.key = key;

        const cw = canvas.width;
        const ch = canvas.height;
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;

        ctx.fillStyle = HERO_BG;
        ctx.fillRect(0, 0, cw, ch);

        if (isDesktop) {
          // Full-bleed edge-to-edge on desktop; subtly shift right as rings swing open so headline stays clear
          const scale = Math.max(cw / iw, ch / ih);
          const dw = iw * scale;
          const dh = ih * scale;
          const rightShift = cw * (0.02 + 0.12 * t);
          const dx = Math.round((cw - dw) / 2 + rightShift);
          const dy = Math.round((ch - dh) / 2);

          if (dx > 0) {
            ctx.drawImage(img, 0, 0, 4, ih, 0, dy, dx + 2, dh);
          }
          if (dx + dw < cw) {
            ctx.drawImage(img, iw - 4, 0, 4, ih, dx + dw - 2, dy, cw - (dx + dw) + 2, dh);
          }
          ctx.drawImage(img, dx, dy, dw, dh);
        } else {
          // Mobile/Tablet: keep the 3D glass rings centered cleanly across the full width
          const scale = Math.min(cw / iw, ch / ih) * 1.18;
          const dw = iw * scale;
          const dh = ih * scale;
          const ringCenterFrac = 0.72 - 0.18 * t;
          const dx = Math.round(cw * 0.5 - dw * ringCenterFrac);
          const dy = Math.round((ch - dh) / 2);

          if (dx > 0) {
            ctx.drawImage(img, 0, 0, 4, ih, 0, Math.max(0, dy), dx + 2, Math.min(ch, dh));
          }
          if (dx + dw < cw) {
            ctx.drawImage(img, iw - 4, 0, 4, ih, dx + dw - 2, Math.max(0, dy), cw - (dx + dw) + 2, Math.min(ch, dh));
          }
          ctx.drawImage(img, dx, dy, dw, dh);
        }
      });
    },
    [findNearestLoaded]
  );

  // Sync canvas dimensions to container & DPR (<= 2x)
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
        stateRef.current.key = "";
        scheduleRender(true);
      }
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [prefersReducedMotion, scheduleRender]);

  // Instant first-frame paint, then keyframes, then fill gaps
  useEffect(() => {
    if (prefersReducedMotion) return;
    let cancelled = false;

    const ordered: number[] = [];
    const seen = new Set<number>();
    const push = (idx: number) => {
      if (idx >= 0 && idx < TOTAL_FRAMES && !seen.has(idx)) {
        seen.add(idx);
        ordered.push(idx);
      }
    };

    push(0);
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
            if (idx === 0 || stateRef.current.key === "") {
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
    // Complete full 3D ring opening smoothly across the sticky hero scroll span
    const t = clamp01(latest / 0.85);
    stateRef.current.t = t;
    stateRef.current.idx = Math.round(t * (TOTAL_FRAMES - 1));
    scheduleRender();
  });

  return (
    <section
      ref={sectionRef}
      aria-label="Macro hero"
      className={`relative bg-[#f8f9f3] dark:bg-background transition-colors ${
        prefersReducedMotion ? "min-h-[calc(100dvh-4rem)]" : "h-[165svh] sm:h-[180svh]"
      }`}
    >
      <div
        className={`${
          prefersReducedMotion ? "relative min-h-[calc(100dvh-4rem)]" : "sticky top-16 h-[calc(100dvh-4rem)]"
        } w-full overflow-hidden flex flex-col justify-center bg-[#f8f9f3] dark:bg-background transition-colors`}
      >
        {/* Full-bleed edge-to-edge 3D rings background canvas (zero box, zero border, zero blur) */}
        <div
          className="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[40svh] sm:max-h-[46svh] lg:max-h-none lg:aspect-auto lg:absolute lg:inset-0 lg:w-full lg:h-full transition-[filter] duration-300 dark:brightness-[0.66] dark:contrast-[1.12] dark:saturate-[1.18]"
          aria-hidden="true"
        >
          {prefersReducedMotion ? (
            <img
              src={frameSrc(0)}
              alt=""
              className="block w-full h-full object-cover object-[72%_50%] lg:object-center"
            />
          ) : (
            <canvas ref={canvasRef} className="block w-full h-full" />
          )}
        </div>

        {/* Seamless dark-mode atmospheric edge blending */}
        <div
          aria-hidden="true"
          className="hidden dark:block pointer-events-none absolute inset-0 bg-gradient-to-b from-background/55 via-transparent to-background/75 lg:z-[5]"
        />
        <div
          aria-hidden="true"
          className="hidden dark:lg:block pointer-events-none absolute inset-y-0 left-0 w-[56%] bg-gradient-to-r from-background via-background/85 to-transparent z-[6]"
        />

        {/* Editorial copy overlaid cleanly on the empty left half */}
        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 pt-2 pb-10 lg:py-0">
          <div className="max-w-xl mx-auto lg:mx-0 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#475569] dark:text-muted-foreground"
            >
              <span className="h-px w-6 bg-calorie" aria-hidden="true" />
              AI-Powered Nutrition Tracking
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 sm:mt-6 font-display text-4xl sm:text-5xl lg:text-[3.75rem] xl:text-[4.25rem] font-semibold tracking-[-0.035em] leading-[1.05] text-[#0f172a] dark:text-foreground"
            >
              Precision nutrition,
              <br />
              <span className="text-[#475569] dark:text-muted-foreground">from a single </span>
              <span className="text-calorie">photo.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 sm:mt-6 mx-auto lg:mx-0 max-w-[42ch] text-base sm:text-lg leading-relaxed text-[#475569] dark:text-muted-foreground"
            >
              Point your camera at any meal. Macro estimates calories, protein, carbs, and fats in seconds — organized in clean daily rings.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 sm:mt-9 flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3"
            >
              <button
                type="button"
                onClick={onGetStarted}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-calorie px-7 py-3.5 text-sm sm:text-base font-semibold text-calorie-foreground shadow-[var(--shadow-glow)] hover:opacity-95 active:scale-[0.98] transition"
              >
                Start tracking free
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center rounded-md border border-black/15 dark:border-border bg-white/70 dark:bg-background/70 px-6 py-3.5 text-sm sm:text-base font-medium text-[#0f172a] dark:text-foreground hover:bg-white dark:hover:bg-muted/60 backdrop-blur-sm transition"
              >
                See how it works
              </a>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.32 }}
              className="mt-6 sm:mt-7 text-xs text-[#64748b] dark:text-muted-foreground tracking-wide"
            >
              Instant photo estimates &middot; Personalized daily goals &middot; Ready on every device
            </motion.p>
          </div>
        </div>

        {/* Whisper-subtle scroll cue at bottom edge */}
        {!prefersReducedMotion && (
          <motion.div
            style={{ opacity: cueOpacity }}
            className="hidden sm:flex pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 z-10 items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-[#64748b] dark:text-muted-foreground"
            aria-hidden="true"
          >
            <span>Scroll</span>
            <ArrowDown className="h-3 w-3 animate-bounce" />
          </motion.div>
        )}

        {/* Hairline bottom progress track */}
        {!prefersReducedMotion && (
          <div className="absolute inset-x-0 bottom-0 h-[2px] bg-black/5 dark:bg-white/10 z-20">
            <motion.div
              style={{ scaleX: barScaleX }}
              className="h-full origin-left bg-calorie"
            />
          </div>
        )}
      </div>
    </section>
  );
}
