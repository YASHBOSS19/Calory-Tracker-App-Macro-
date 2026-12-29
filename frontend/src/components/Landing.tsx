import { motion } from "framer-motion";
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

export function Landing({ onGetStarted, onSignIn }: LandingProps) {
  return (
    <div className="min-h-dvh flex flex-col bg-background text-foreground overflow-x-clip">
      {/* Minimal sticky header */}
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl pt-safe">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2.5 hover:opacity-80 transition shrink-0"
          >
            <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-calorie shadow-[var(--shadow-glow)]">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-calorie-foreground/90" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight">Macro</span>
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm text-muted-foreground" aria-label="Landing navigation">
            <a href="#features" className="hover:text-foreground transition">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-foreground transition">
              How it works
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onSignIn}
              className="px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={onGetStarted}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 transition"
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

        {/* Minimal feature bento */}
        <section id="features" className="scroll-mt-20 border-t border-border/60 py-20 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-calorie">
                Built for clarity
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.12]">
                Everything you need.
                <br />
                Nothing in the way.
              </h2>
            </div>

            <div className="mt-12 sm:mt-16 grid grid-cols-1 md:grid-cols-3 border-t border-border divide-y md:divide-y-0 md:divide-x divide-border">
              {FEATURES.map(({ number, title, description, visual }, index) => (
                <motion.article
                  key={number}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.55, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="group py-8 md:py-10 md:px-8 first:md:pl-0 last:md:pr-0"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-muted/40">
                      {visual}
                    </div>
                    <span className="font-mono text-xs text-muted-foreground">{number}</span>
                  </div>

                  <h3 className="mt-6 font-display text-xl font-semibold tracking-tight text-foreground">
                    {title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 border-t border-border/60 py-20 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
                How it works
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.12]">
                From plate to ring in three steps.
              </h2>
            </div>

            <div className="mt-12 sm:mt-16 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8 lg:gap-12">
              {STEPS.map((item, index) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="border-t border-border pt-6"
                >
                  <span className="font-mono text-xs font-medium text-calorie">{item.step}</span>
                  <h3 className="mt-3 font-display text-xl font-semibold tracking-tight">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Architectural full-width closing CTA band */}
        <section className="relative overflow-hidden border-t border-border bg-card/35 py-20 sm:py-24 lg:py-28">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -bottom-24 mx-auto h-56 w-2/3 blur-3xl opacity-35"
            style={{
              background:
                "radial-gradient(ellipse at center, color-mix(in oklab, var(--color-calorie) 32%, transparent), transparent 70%)",
            }}
          />
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8"
          >
            <div className="max-w-xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-calorie">
                Get started
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.08]">
                Track smarter.
                <br />
                Keep it simple.
              </h2>
              <p className="mt-4 text-sm sm:text-base text-muted-foreground">
                Set up your personal goals in under a minute and start logging with clarity.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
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
            </div>
          </motion.div>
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
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" stroke="var(--color-foreground)" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="12" cy="12" r="3.5" stroke="var(--color-calorie)" strokeWidth="1.8" />
    </svg>
  );
}

function BarsGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <rect x="4" y="13" width="3.5" height="7" rx="1.75" fill="var(--color-protein)" />
      <rect x="10.25" y="6" width="3.5" height="14" rx="1.75" fill="var(--color-calorie)" />
      <rect x="16.5" y="10" width="3.5" height="10" rx="1.75" fill="var(--color-carbs)" />
    </svg>
  );
}

function CurveGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path d="M3 16c3.5 0 4.5-6 8.5-6s5 4 9.5-5" stroke="var(--color-fats)" strokeWidth="1.9" strokeLinecap="round" />
      <circle cx="20.5" cy="5.5" r="2" fill="var(--color-calorie)" />
    </svg>
  );
}
