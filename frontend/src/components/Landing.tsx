import { motion } from "framer-motion";
import { Activity, ArrowRight, Camera, Sparkles } from "lucide-react";

type LandingProps = {
  onGetStarted: () => void;
  onSignIn: () => void;
};

const features = [
  { Icon: Camera, title: "Scan Meal", description: "Take a photo, AI estimates calories & macros instantly." },
  { Icon: Activity, title: "Smart Goals", description: "Personalized TDEE using the Mifflin-St Jeor formula." },
  { Icon: Sparkles, title: "Beautiful Logs", description: "Apple-Health-inspired rings, charts and progress." },
];

export function Landing({ onGetStarted, onSignIn }: LandingProps) {
  return (
    <div className="min-h-dvh flex flex-col">
      <header className="absolute top-0 inset-x-0 z-10 pt-safe">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2 hover:opacity-70"
          >
            <div className="h-8 w-8 rounded-2xl bg-calorie shadow-[var(--shadow-glow)]" />
            <span className="font-display text-lg font-semibold">Macro</span>
          </button>
          <button type="button" onClick={onSignIn} className="text-sm font-medium hover:opacity-70">
            Sign in
          </button>
        </div>
      </header>

      <section className="relative flex-1 overflow-hidden pt-24 sm:pt-32 lg:pt-36 pb-16 sm:pb-24">
        <div
          className="absolute inset-0 -z-10 opacity-60"
          style={{
            background:
              "radial-gradient(60% 50% at 50% 0%, color-mix(in oklab, var(--color-calorie) 18%, transparent), transparent 70%)",
          }}
        />
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
          <motion.span
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur"
          >
            <Sparkles className="h-3.5 w-3.5 text-calorie shrink-0" />
            AI-powered meal scanning
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="mt-5 sm:mt-6 font-display text-4xl sm:text-6xl lg:text-7xl font-semibold leading-[1.06] tracking-tight"
          >
            Snap a meal.
            <br />
            <span className="text-calorie">Know your macros.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="mt-5 sm:mt-6 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto"
          >
            The fastest way to track calories, protein, carbs and fats &mdash; designed with the simplicity of
            Apple Health and the intelligence of AI.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="mt-8 sm:mt-10 flex items-center justify-center gap-3"
          >
            <button
              type="button"
              onClick={onGetStarted}
              className="inline-flex items-center gap-2 rounded-full bg-calorie px-6 py-3 text-sm sm:text-base font-medium text-calorie-foreground shadow-[var(--shadow-glow)] hover:scale-[1.02] transition"
            >
              Get started free <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        </div>

        <div className="mx-auto max-w-5xl px-4 sm:px-6 mt-14 sm:mt-20 lg:mt-24 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {features.map(({ Icon, title, description }, index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              className="rounded-3xl bg-card border border-border p-5 sm:p-6 shadow-[var(--shadow-soft)] sm:last:col-span-2 lg:last:col-span-1"
            >
              <Icon className="h-6 w-6 text-calorie" />
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="py-8 sm:py-10 px-4 text-center text-xs text-muted-foreground pb-safe">
        Built with care &middot; Track smarter, eat better.
      </footer>
    </div>
  );
}
