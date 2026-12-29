import { useEffect, useState } from "react";
import axios from "axios";
import { Camera, List, Home, TrendingUp, Settings, Droplet, Flame, Plus } from "lucide-react";
import { API_BASE } from "./lib/api";
import { CalorieRing } from "./components/CalorieRing";
import { MacroBar } from "./components/MacroBar";
import { MealScanner } from "./components/MealScanner";
import { type Log } from "./components/MealHistory";
import { Landing } from "./components/Landing";
import { Auth } from "./components/Auth";
import { LogView } from "./components/LogView";
import { ProgressView } from "./components/ProgressView";
import { SettingsView } from "./components/SettingsView";
import { PageHeader } from "./components/PageHeader";
import { Footer } from "./components/Footer";

type Goals = {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  tdee: number;
};

const DEFAULT_GOALS: Goals = {
  calories: 2000,
  protein: 150,
  carbs: 200,
  fats: 65,
  tdee: 2000,
};

const NAV_ITEMS = [
  { id: "dashboard", label: "Home", Icon: Home },
  { id: "scan", label: "Scan", Icon: Camera },
  { id: "log", label: "Log", Icon: List },
  { id: "progress", label: "Progress", Icon: TrendingUp },
  { id: "settings", label: "Settings", Icon: Settings },
] as const;

type ViewId = (typeof NAV_ITEMS)[number]["id"];

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [authView, setAuthView] = useState<"landing" | "auth">("landing");
  const [view, setView] = useState<ViewId>("dashboard");
  const [logs, setLogs] = useState<Log[]>([]);
  const [waterMl, setWaterMl] = useState(0);
  const [addingWater, setAddingWater] = useState<number | null>(null);
  const [goals, setGoals] = useState<Goals>(DEFAULT_GOALS);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  // Apply theme to HTML
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  const fetchLogs = async () => {
    if (!isAuthenticated || !user?.id) {
      setLogs([]);
      return;
    }

    try {
      const response = await axios.get(`${API_BASE}/logs`, {
        params: { user_id: user.id },
      });
      setLogs(response.data);
    } catch (err) {
      console.error("Failed to fetch logs. Is your FastAPI server running?", err);
    }
  };

  const fetchWater = async () => {
    if (!isAuthenticated || !user?.id) {
      setWaterMl(0);
      return;
    }

    try {
      const response = await axios.get(`${API_BASE}/water`, {
        params: { user_id: user.id },
      });
      setWaterMl(response.data.total_ml || 0);
    } catch (err) {
      console.error("Failed to fetch water logs. Is your FastAPI server running?", err);
    }
  };

  const fetchSettings = async () => {
    if (!isAuthenticated || !user?.id) {
      setGoals(DEFAULT_GOALS);
      return;
    }

    try {
      const response = await axios.get(`${API_BASE}/settings`, {
        params: { user_id: user.id },
      });
      setGoals({
        calories: response.data.calorie_goal,
        protein: response.data.protein_goal_g,
        carbs: response.data.carbs_goal_g,
        fats: response.data.fats_goal_g,
        tdee: response.data.tdee,
      });
    } catch (err) {
      console.error("Failed to fetch settings. Is your FastAPI server running?", err);
    }
  };

  const addWater = async (ml: number) => {
    if (!user?.id) return;
    setAddingWater(ml);

    try {
      await axios.post(`${API_BASE}/water`, {
        user_id: user.id,
        ml,
      });
      setWaterMl((current) => current + ml);
    } catch (err) {
      console.error("Failed to add water log", err);
    } finally {
      setAddingWater(null);
    }
  };

  useEffect(() => {
    fetchLogs();
    fetchWater();
    fetchSettings();
  }, [view, isAuthenticated, user?.id]);

  // Calculate totals from logs
  const totals = logs.reduce(
    (acc, log) => ({
      calories: acc.calories + (log.calories || 0),
      protein: acc.protein + (log.protein_g || 0),
      carbs: acc.carbs + (log.carbs_g || 0),
      fats: acc.fats + (log.fats_g || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 }
  );

  if (!isAuthenticated) {
    return (
      <div className={`min-h-dvh overflow-x-clip ${authView === "auth" ? "bg-vignette" : ""}`}>
        <main className="w-full">
          {authView === "landing" ? (
            <Landing onGetStarted={() => setAuthView("auth")} onSignIn={() => setAuthView("auth")} />
          ) : (
            <Auth
              onSignIn={(userData) => {
                setUser(userData);
                setIsAuthenticated(true);
              }}
              onBack={() => setAuthView("landing")}
            />
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-vignette flex flex-col lg:flex-row overflow-x-clip">
      {/* Desktop / Laptop Sidebar Navigation */}
      <aside className="hidden lg:flex lg:flex-col w-60 xl:w-64 shrink-0 sticky top-0 h-dvh border-r border-border bg-card/70 backdrop-blur-md px-4 py-6 z-30">
        <button
          type="button"
          onClick={() => setView("dashboard")}
          className="flex items-center gap-3 px-3 mb-8 text-left hover:opacity-80 transition"
        >
          <div className="h-9 w-9 rounded-2xl bg-calorie shadow-[var(--shadow-glow)] shrink-0" />
          <span className="font-display text-xl font-bold tracking-tight">Macro</span>
        </button>

        <nav className="flex-1 flex flex-col gap-1.5" aria-label="Primary navigation">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const active = view === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition ${
                  active
                    ? "bg-calorie/10 text-calorie"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-4 mt-4 border-t border-border px-3 min-w-0">
          <div className="text-sm font-semibold text-foreground truncate">
            {user?.full_name || "Account"}
          </div>
          <div className="text-xs text-muted-foreground truncate mt-0.5">
            {user?.email || ""}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 w-full mx-auto max-w-2xl md:max-w-3xl lg:max-w-5xl xl:max-w-6xl px-4 sm:px-6 lg:px-8 xl:px-10 pt-[calc(1.75rem+env(safe-area-inset-top))] sm:pt-[calc(2.5rem+env(safe-area-inset-top))] lg:pt-[calc(3rem+env(safe-area-inset-top))] pb-[calc(5.75rem+env(safe-area-inset-bottom))] lg:pb-8">
        <div className="flex-1">
        {view === "dashboard" && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <PageHeader
              eyebrow={`Today · ${new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}`}
              title={`Hello${user?.full_name ? `, ${user.full_name.split(" ")[0]}` : ""}`}
              subtitle="Here's your daily calorie and macro balance."
              action={
                <button
                  type="button"
                  onClick={() => setView("scan")}
                  className="flex items-center gap-2 bg-calorie text-calorie-foreground px-4 sm:px-5 py-2.5 rounded-full font-medium shadow-[var(--shadow-glow)] hover:opacity-90 active:scale-[0.98] transition shrink-0"
                >
                  <Camera className="h-4 w-4 shrink-0" />
                  <span className="text-sm">Scan Meal</span>
                </button>
              }
            />

            {/* Responsive Dashboard Grid: stacked on phones/tablets, 2-column on laptops/desktops */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
              <div className="lg:col-span-6 xl:col-span-5 min-w-0">
                <CalorieRing consumed={totals.calories} goal={goals.calories} size={300} stroke={22} />
              </div>

              <div className="lg:col-span-6 xl:col-span-7 flex flex-col gap-4 sm:gap-5 min-w-0 justify-between">
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3.5 sm:gap-4">
                  <MacroBar label="Protein" color="protein" value={totals.protein} goal={goals.protein} />
                  <MacroBar label="Carbs" color="carbs" value={totals.carbs} goal={goals.carbs} />
                  <MacroBar label="Fats" color="fats" value={totals.fats} goal={goals.fats} />
                </div>

                {/* Water Card */}
                <div className="bg-card border border-border p-4 sm:p-5 lg:p-6 rounded-3xl shadow-[var(--shadow-soft)]">
                  <div className="flex items-center justify-between gap-2 mb-3.5 sm:mb-4">
                    <div className="flex items-center gap-2">
                      <Droplet className="h-5 w-5 text-water shrink-0" />
                      <span className="font-semibold text-foreground">Water</span>
                    </div>
                    <span className="text-sm font-medium text-muted-foreground tabular-nums">{waterMl} ml</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {[250, 500, 750].map((ml) => (
                      <button
                        key={ml}
                        type="button"
                        onClick={() => addWater(ml)}
                        disabled={addingWater !== null}
                        className="py-2.5 sm:py-3 px-2 rounded-full border border-border text-xs font-medium hover:bg-muted/50 disabled:opacity-50 transition whitespace-nowrap"
                      >
                        {addingWater === ml ? "Adding..." : `+${ml} ml`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Today's Log */}
            <div className="pt-1 sm:pt-2">
              <div className="flex items-center justify-between mb-3.5 sm:mb-4 px-1">
                <h3 className="font-display text-lg sm:text-xl font-bold">Today's Log</h3>
                <button
                  type="button"
                  onClick={() => setView("log")}
                  className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition"
                >
                  <Plus className="h-4 w-4" /> Add
                </button>
              </div>
              {logs.length === 0 ? (
                <div className="bg-card border border-border p-6 sm:p-8 rounded-3xl shadow-[var(--shadow-soft)] text-center text-sm text-muted-foreground">
                  No meals logged yet today. Tap <span className="text-calorie font-medium">Scan Meal</span> to begin.
                </div>
              ) : (
                <ul className="grid grid-cols-1 xl:grid-cols-2 gap-2.5 sm:gap-3">
                  {logs.map((log) => (
                    <li
                      key={log.id}
                      className="bg-card border border-border p-3.5 sm:p-4 rounded-2xl shadow-[var(--shadow-soft)] flex items-center gap-3 min-w-0"
                    >
                      {log.image_url ? (
                        <img src={log.image_url} alt={log.name} className="h-12 w-12 rounded-xl object-cover shrink-0" />
                      ) : (
                        <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                          <Flame className="h-5 w-5" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-medium truncate">{log.name || "Unknown meal"}</span>
                          <span className="font-display tabular-nums shrink-0 text-sm sm:text-base">{Math.round(log.calories || 0)} kcal</span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5 truncate">
                          P {Math.round(log.protein_g || 0)}g - C {Math.round(log.carbs_g || 0)}g - F {Math.round(log.fats_g || 0)}g
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {view === "scan" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <MealScanner
              userId={user?.id}
              onScanComplete={() => {
                fetchLogs();
                setView("dashboard");
              }}
            />
          </div>
        )}

        {view === "log" && <LogView userId={user?.id} onLogAdded={fetchLogs} />}

        {view === "progress" && <ProgressView userId={user?.id} />}

        {view === "settings" && (
          <SettingsView
            user={user}
            goals={goals}
            onSettingsSaved={fetchSettings}
            onSignOut={() => {
              setIsAuthenticated(false);
              setUser(null);
              setLogs([]);
              setWaterMl(0);
              setGoals(DEFAULT_GOALS);
              setAuthView("landing");
              setView("dashboard");
            }}
            theme={theme}
            onToggleTheme={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
          />
        )}
        </div>
        <Footer variant="app" activeView={view} onNavigate={setView} />
      </main>

      {/* Mobile / Tablet Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 bg-background/90 backdrop-blur-md border-t border-border pt-2 pb-safe z-50"
        aria-label="Mobile navigation"
      >
        <div className="max-w-2xl mx-auto px-2 sm:px-6 flex items-center justify-around">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const active = view === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-1 py-1.5 px-2.5 sm:px-4 rounded-xl transition min-w-[3.25rem] ${
                  active ? "text-calorie" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                <span className="text-[10px] sm:text-[11px] font-medium leading-none">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
