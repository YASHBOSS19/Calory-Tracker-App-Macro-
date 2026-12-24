import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { HeroScene3D } from "./HeroScene3D";

type LandingProps = {
  onGetStarted: () => void;
  onSignIn: () => void;
};

const FEATURES = [
  {
    number: "01",
    title: "Vision scanning",
    description:
      "Snap or upload a meal photo. Gemini Vision estimates portion size, calories, protein, carbs, and fats in seconds.",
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
      "Take a photo on your phone or upload from desktop. Images are processed in memory and never stored on disk.",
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
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 transition"
            >
              Get started
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero section */}
        <section className="relative overflow-x-clip">
          {/* Subtle architectural dot backdrop fading radially */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              backgroundImage:
                "radial-gradient(color-mix(in oklab, var(--color-foreground) 9%, transparent) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
              maskImage: "radial-gradient(ellipse 75% 65% at 50% 35%, black 15%, transparent 75%)",
              WebkitMaskImage: "radial-gradient(ellipse 75% 65% at 50% 35%, black 15%, transparent 75%)",
            }}
          />

          <div className="mx-auto grid max-w-6xl grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-8 px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-20 sm:pb-24 lg:pt-20 lg:pb-28">
            {/* Editorial copy */}
            <div className="lg:col-span-6 text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-[var(--shadow-soft)] backdrop-blur"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-calorie" />
                AI-Powered Nutrition Tracking
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                className="mt-6 font-display text-4xl sm:text-5xl lg:text-[3.75rem] xl:text-[4.25rem] font-semibold tracking-[-0.035em] leading-[1.05] text-foreground"
              >
                Precision nutrition,
                <br />
                <span className="text-muted-foreground">from a single </span>
                <span className="text-calorie">photo.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                className="mt-5 sm:mt-6 mx-auto lg:mx-0 max-w-[44ch] text-base sm:text-lg leading-relaxed text-muted-foreground"
              >
                Point your camera at any meal. Macro estimates calories, protein, carbs, and fats in seconds — organized in clean daily rings.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="mt-8 sm:mt-9 flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3"
              >
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-calorie px-7 py-3.5 text-sm sm:text-base font-semibold text-calorie-foreground shadow-[var(--shadow-glow)] hover:opacity-95 active:scale-[0.98] transition"
                >
                  Start tracking free
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center justify-center rounded-full border border-border bg-card/70 px-6 py-3.5 text-sm sm:text-base font-medium text-foreground hover:bg-muted/60 transition backdrop-blur"
                >
                  See how it works
                </a>
              </motion.div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.32 }}
                className="mt-7 text-xs text-muted-foreground tracking-wide"
              >
                Gemini Vision AI &middot; Mifflin-St Jeor targets &middot; Mobile, tablet &amp; desktop
              </motion.p>
            </div>

            {/* 3D Interactive Showcase */}
            <div className="lg:col-span-6 w-full">
              <HeroScene3D />
            </div>
          </div>
        </section>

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

            <div className="mt-12 sm:mt-14 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {FEATURES.map(({ number, title, description, visual }, index) => (
                <motion.article
                  key={number}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.55, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="group flex flex-col justify-between rounded-[1.75rem] border border-border bg-card p-6 sm:p-8 shadow-[var(--shadow-soft)] hover:border-foreground/20 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-background/80">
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
                  </div>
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

        {/* Minimalist closing CTA */}
        <section className="px-4 sm:px-6 lg:px-8 pb-20 sm:pb-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-border bg-card px-6 py-14 sm:px-12 sm:py-20 text-center shadow-[var(--shadow-soft)]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 -bottom-24 mx-auto h-56 w-2/3 rounded-full blur-3xl opacity-45"
              style={{
                background:
                  "radial-gradient(ellipse at center, color-mix(in oklab, var(--color-calorie) 35%, transparent), transparent 70%)",
              }}
            />
            <div className="relative mx-auto max-w-xl">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.08]">
                Track smarter.
                <br />
                Keep it simple.
              </h2>
              <p className="mt-4 text-sm sm:text-base text-muted-foreground">
                Create an account in seconds or explore instantly with the demo workspace.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-calorie px-7 py-3.5 text-sm sm:text-base font-semibold text-calorie-foreground shadow-[var(--shadow-glow)] hover:opacity-95 active:scale-[0.98] transition"
                >
                  Get started free
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="w-full sm:w-auto px-5 py-3 text-sm font-medium text-muted-foreground hover:text-foreground transition"
                >
                  Sign in to existing account
                </button>
              </div>
            </div>
          </motion.div>
        </section>
      </main>

      {/* Clean footer */}
      <footer className="border-t border-border/60 pb-safe">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-7 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-calorie" />
            <span className="font-display font-semibold text-foreground">Macro</span>
            <span>&middot;</span>
            <span>Meal Vision Quest</span>
          </div>
          <span>AI calorie &amp; macro tracking &middot; Built for clarity</span>
        </div>
      </footer>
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
