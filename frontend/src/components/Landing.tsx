import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { HeroScrollSection } from "./HeroScrollSection";
import { MealScrollShowcase } from "./MealScrollShowcase";
import { Footer } from "./Footer";

type LandingProps = {
  onGetStarted: () => void;
  onSignIn: () => void;
};

const FEATURES = [
  {
    number: "01",
    title: "Vision scanning",
    description:
      "Snap or upload any meal photo to receive realistic estimates of portion size, calories, protein, carbs, and fats in seconds.",
    visual: <ScanGlyph />,
  },
  {
    number: "02",
    title: "Adaptive targets",
    description:
      "Personalized daily targets powered by the Mifflin-St Jeor equation based on your body metrics, activity, and goal.",
    visual: <BarsGlyph />,
  },
  {
    number: "03",
    title: "Calm daily tracking",
    description:
      "Meals, hydration, and bodyweight trends live together in clean light and dark views built for every screen size.",
    visual: <CurveGlyph />,
  },
] as const;

const STEPS = [
  {
    step: "01",
    title: "Capture",
    description:
      "Capture a photo on mobile or upload from desktop. Your photos are analyzed privately and never saved to our servers.",
  },
  {
    step: "02",
    title: "Analyze",
    description:
      "AI returns a structured nutrition breakdown with estimated calories, macros, portion size, and confidence level.",
  },
  {
    step: "03",
    title: "Track",
    description:
      "Confirm in one tap and watch your calorie ring, macro bars, water intake, and weight trend stay in sync.",
  },
] as const;

const REVEAL_EASE = [0.22, 1, 0.36, 1] as const;
const REVEAL_VIEWPORT = { once: true, amount: 0.2 } as const;

export function Landing({ onGetStarted, onSignIn }: LandingProps) {
  const prefersReducedMotion = useReducedMotion();

  const reveal = (delay = 0, y = 20) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y },
          whileInView: { opacity: 1, y: 0 },
          viewport: REVEAL_VIEWPORT,
          transition: { duration: 0.65, delay, ease: REVEAL_EASE },
        };

  const drawRule = (delay = 0) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { scaleX: 0 },
          whileInView: { scaleX: 1 },
          viewport: REVEAL_VIEWPORT,
          transition: { duration: 0.85, delay, ease: REVEAL_EASE },
        };

  return (
    <div className="min-h-dvh flex flex-col bg-background text-foreground overflow-x-clip">
      {/* Fully transparent floating navbar */}
      <header className="fixed top-0 inset-x-0 z-40 bg-transparent pt-safe">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2.5 hover:opacity-80 transition shrink-0"
          >
            <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-calorie shadow-[var(--shadow-glow)]">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-calorie-foreground/90" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-[#0f172a] dark:text-foreground">
              Macro
            </span>
          </button>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#334155] dark:text-muted-foreground"
            aria-label="Landing navigation"
          >
            <a href="#features" className="hover:text-[#0f172a] dark:hover:text-foreground transition">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#0f172a] dark:hover:text-foreground transition">
              How it works
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onSignIn}
              className="px-3 py-2 text-sm font-medium text-[#334155] dark:text-muted-foreground hover:text-[#0f172a] dark:hover:text-foreground transition"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={onGetStarted}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-[#0f172a] dark:bg-foreground px-4 py-2 text-sm font-medium text-white dark:text-background hover:opacity-90 transition"
            >
              Get started
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Full-bleed scroll-animated 3D glass rings hero */}
        <HeroScrollSection onGetStarted={onGetStarted} />

        {/* Scroll-linked meal breakdown animation */}
        <MealScrollShowcase />

        {/* Minimal feature editorial grid — scroll-down-only animations */}
        <section id="features" className="relative scroll-mt-20 py-20 sm:py-24 lg:py-28">
          <motion.div
            aria-hidden="true"
            {...drawRule(0)}
            className="absolute inset-x-0 top-0 h-px bg-border/70 origin-left"
          />

          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl">
              <motion.p
                {...reveal(0, 14)}
                className="inline-flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.2em] text-calorie"
              >
                <span className="h-px w-6 bg-calorie" aria-hidden="true" />
                Built for clarity
              </motion.p>
              <motion.h2
                {...reveal(0.08, 22)}
                className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.12]"
              >
                Everything you need.
                <br />
                Nothing in the way.
              </motion.h2>
            </div>

            <div className="relative mt-12 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-border">
              <motion.div
                aria-hidden="true"
                {...drawRule(0.12)}
                className="absolute inset-x-0 top-0 h-px bg-border origin-left"
              />
              {FEATURES.map(({ number, title, description, visual }, index) => (
                <motion.article
                  key={number}
                  {...reveal(0.14 + index * 0.1, 24)}
                  className={`group relative overflow-hidden p-6 sm:p-8 lg:p-9 border-b border-border lg:border-b-0 ${
                    index === 0 ? "sm:border-r" : ""
                  } ${
                    index === 1 ? "lg:border-r" : ""
                  } ${
                    index === 2 ? "sm:col-span-2 lg:col-span-1" : ""
                  } hover:bg-card/65 active:bg-card/75 transition-colors duration-300`}
                >
                  {/* Animated coral accent line drawing across top on hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-calorie transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
                  />

                  <div className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 motion-reduce:transform-none">
                    <div className="flex items-center justify-between">
                      <motion.div
                        initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={REVEAL_VIEWPORT}
                        transition={{ duration: 0.5, delay: 0.2 + index * 0.1, ease: REVEAL_EASE }}
                        className="flex h-11 w-11 items-center justify-center rounded-md border border-border bg-muted/40 transition-all duration-300 group-hover:border-calorie/50 group-hover:bg-calorie/10 group-hover:scale-105"
                      >
                        {visual}
                      </motion.div>
                      <span className="font-mono text-xs text-muted-foreground transition-colors duration-300 group-hover:text-calorie">
                        {number}
                      </span>
                    </div>

                    <h3 className="mt-6 font-display text-xl font-semibold tracking-tight text-foreground transition-colors duration-300 group-hover:text-calorie">
                      {title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                      {description}
                    </p>

                    <div
                      aria-hidden="true"
                      className="mt-6 flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-muted-foreground/70 transition-colors duration-300 group-hover:text-foreground"
                    >
                      <span className="h-px w-4 bg-border transition-all duration-300 group-hover:w-8 group-hover:bg-calorie" />
                      <span>0{index + 1}</span>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* How it works — scroll-down-only animations */}
        <section id="how-it-works" className="relative scroll-mt-20 py-20 sm:py-24 lg:py-28">
          <motion.div
            aria-hidden="true"
            {...drawRule(0)}
            className="absolute inset-x-0 top-0 h-px bg-border/70 origin-left"
          />

          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl">
              <motion.p
                {...reveal(0, 14)}
                className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground"
              >
                How it works
              </motion.p>
              <motion.h2
                {...reveal(0.08, 22)}
                className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.12]"
              >
                From plate to ring in three steps.
              </motion.h2>
            </div>

            <div className="mt-12 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-10">
              {STEPS.map((item, index) => (
                <motion.div
                  key={item.step}
                  {...reveal(0.12 + index * 0.12, 22)}
                  className={`group relative p-6 sm:p-7 hover:bg-card/60 active:bg-card/75 transition-colors duration-300 ${
                    index === 2 ? "sm:col-span-2 lg:col-span-1" : ""
                  }`}
                >
                  {/* Base hairline drawn on scroll down */}
                  <motion.div
                    aria-hidden="true"
                    {...drawRule(0.12 + index * 0.12)}
                    className="absolute inset-x-0 top-0 h-px bg-border origin-left"
                  />
                  {/* Coral accent sweeping across top border on hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-calorie transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
                  />

                  <div className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 motion-reduce:transform-none">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-calorie">
                        {item.step}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-px w-0 bg-calorie transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:w-8"
                      />
                    </div>
                    <h3 className="mt-3.5 font-display text-xl font-semibold tracking-tight text-foreground transition-colors duration-300 group-hover:text-calorie">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Architectural full-width closing CTA band — scroll-down-only animations */}
        <section className="relative overflow-hidden bg-card/35 py-20 sm:py-24 lg:py-28">
          <motion.div
            aria-hidden="true"
            {...drawRule(0)}
            className="absolute inset-x-0 top-0 h-px bg-border origin-left"
          />
          <motion.div
            aria-hidden="true"
            initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.82 }}
            whileInView={{ opacity: 0.35, scale: 1 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 1.0, ease: REVEAL_EASE }}
            className="pointer-events-none absolute inset-x-0 -bottom-24 mx-auto h-56 w-2/3 blur-3xl"
            style={{
              background:
                "radial-gradient(ellipse at center, color-mix(in oklab, var(--color-calorie) 32%, transparent), transparent 70%)",
            }}
          />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
            <div className="max-w-xl">
              <motion.p
                {...reveal(0, 12)}
                className="text-[11px] font-semibold uppercase tracking-[0.2em] text-calorie"
              >
                Get started
              </motion.p>
              <motion.h2
                {...reveal(0.08, 24)}
                className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.08]"
              >
                Track smarter.
                <br />
                Keep it simple.
              </motion.h2>
              <motion.p
                {...reveal(0.16, 16)}
                className="mt-4 text-sm sm:text-base text-muted-foreground"
              >
                Set up your personal goals in under a minute and start logging with clarity.
              </motion.p>
            </div>
            <motion.div
              {...reveal(0.22, 18)}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0"
            >
              <button
                type="button"
                onClick={onGetStarted}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-calorie px-7 py-3.5 text-sm sm:text-base font-semibold text-calorie-foreground shadow-[var(--shadow-glow)] hover:opacity-95 active:scale-[0.98] transition"
              >
                Get started free
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center justify-center rounded-md border border-border bg-background px-6 py-3.5 text-sm sm:text-base font-medium text-foreground hover:bg-muted/60 transition"
              >
                Sign in
              </button>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer
        variant="landing"
        onGetStarted={onGetStarted}
        onSignIn={onSignIn}
      />
    </div>
  );
}

function ScanGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 overflow-visible" fill="none" aria-hidden="true">
      <path
        d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"
        stroke="var(--color-foreground)"
        strokeWidth="1.7"
        strokeLinecap="round"
        className="origin-center transition-transform duration-300 group-hover:scale-110"
      />
      <circle
        cx="12"
        cy="12"
        r="3.5"
        stroke="var(--color-calorie)"
        strokeWidth="1.8"
        className="origin-center transition-transform duration-300 group-hover:scale-90"
      />
    </svg>
  );
}

function BarsGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <rect
        x="4"
        y="13"
        width="3.5"
        height="7"
        rx="1.75"
        fill="var(--color-protein)"
        className="[transform-box:fill-box] origin-bottom transition-transform duration-300 group-hover:scale-y-125"
      />
      <rect
        x="10.25"
        y="6"
        width="3.5"
        height="14"
        rx="1.75"
        fill="var(--color-calorie)"
        className="[transform-box:fill-box] origin-bottom transition-transform duration-300 delay-75 group-hover:scale-y-[0.82]"
      />
      <rect
        x="16.5"
        y="10"
        width="3.5"
        height="10"
        rx="1.75"
        fill="var(--color-carbs)"
        className="[transform-box:fill-box] origin-bottom transition-transform duration-300 delay-150 group-hover:scale-y-[1.35]"
      />
    </svg>
  );
}

function CurveGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 overflow-visible" fill="none" aria-hidden="true">
      <path
        d="M3 16c3.5 0 4.5-6 8.5-6s5 4 9.5-5"
        stroke="var(--color-fats)"
        strokeWidth="1.9"
        strokeLinecap="round"
        className="transition-transform duration-300 group-hover:-translate-y-0.5"
      />
      <circle
        cx="20.5"
        cy="5.5"
        r="2"
        fill="var(--color-calorie)"
        className="[transform-box:fill-box] origin-center transition-transform duration-300 group-hover:scale-150"
      />
    </svg>
  );
}
