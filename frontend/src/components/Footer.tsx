import { motion, useReducedMotion } from "framer-motion";
import { ArrowUp } from "lucide-react";

type AppView = "dashboard" | "scan" | "log" | "progress" | "settings";

type LandingFooterProps = {
  variant: "landing";
  onGetStarted: () => void;
  onSignIn: () => void;
};

type AppFooterProps = {
  variant: "app";
  activeView: AppView;
  onNavigate: (view: AppView) => void;
};

type FooterProps = LandingFooterProps | AppFooterProps;

const APP_LINKS: { id: AppView; label: string }[] = [
  { id: "dashboard", label: "Home" },
  { id: "scan", label: "Scan" },
  { id: "log", label: "Log" },
  { id: "progress", label: "Progress" },
  { id: "settings", label: "Settings" },
];

export function Footer(props: FooterProps) {
  const year = new Date().getFullYear();
  const prefersReducedMotion = useReducedMotion();

  if (props.variant === "app") {
    return (
      <footer className="mt-12 sm:mt-14 pt-6 border-t border-border/60 text-xs text-muted-foreground">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <span className="h-2 w-2 rounded-full bg-calorie" aria-hidden="true" />
            <span className="font-display font-semibold text-foreground">Macro</span>
            <span className="text-border">&middot;</span>
            <span>&copy; {year}</span>
          </div>

          <nav
            aria-label="Footer navigation"
            className="hidden sm:flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5"
          >
            {APP_LINKS.map((link) => {
              const active = props.activeView === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => props.onNavigate(link.id)}
                  aria-current={active ? "page" : undefined}
                  className={`transition ${
                    active
                      ? "font-medium text-foreground"
                      : "hover:text-foreground"
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          <span className="text-[11px] text-muted-foreground/90 text-center sm:text-right">
            Estimates are informational, not medical advice.
          </span>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-border/70 bg-card/35 pb-safe">
      <motion.div
        initial={prefersReducedMotion ? undefined : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-12 sm:pt-14 pb-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand column */}
          <div className="md:col-span-5 max-w-sm">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="flex items-center gap-2.5 hover:opacity-80 transition"
            >
              <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-calorie shadow-[var(--shadow-glow)] shrink-0">
                <span className="h-2.5 w-2.5 rounded-full border-2 border-calorie-foreground/90" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-foreground">
                Macro
              </span>
            </button>

            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              AI-powered calorie, macro, and hydration tracking designed for calm daily clarity across every screen size.
            </p>

            <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Meal Vision Quest
            </p>
          </div>

          {/* Navigation columns */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground">
                Product
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                <li>
                  <a href="#features" className="hover:text-foreground transition">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-foreground transition">
                    How it works
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground">
                Account
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                <li>
                  <button
                    type="button"
                    onClick={props.onGetStarted}
                    className="hover:text-foreground transition"
                  >
                    Create account
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={props.onSignIn}
                    className="hover:text-foreground transition"
                  >
                    Sign in
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground">
                Platform
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                <li>Smart photo analysis</li>
                <li>Mifflin-St Jeor TDEE</li>
                <li>Mobile &amp; desktop</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom meta bar */}
        <div className="mt-10 sm:mt-12 pt-6 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1">
            <span>&copy; {year} Macro &middot; Meal Vision Quest</span>
            <span className="hidden sm:inline text-border">&middot;</span>
            <span>AI nutrition estimates are informational, not medical advice.</span>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-[11px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 transition shrink-0"
          >
            Back to top
            <ArrowUp className="h-3 w-3" />
          </button>
        </div>
      </motion.div>
    </footer>
  );
}
