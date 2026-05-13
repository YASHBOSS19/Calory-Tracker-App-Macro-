import { useEffect, useState } from "react";
import axios from "axios";
import { Camera, List, Home, TrendingUp, Settings, Droplet, Flame, Plus } from "lucide-react";
import { CalorieRing } from "./components/CalorieRing";
import { MacroBar } from "./components/MacroBar";
import { MealScanner } from "./components/MealScanner";
import { type Log } from "./components/MealHistory";
import { Landing } from "./components/Landing";
import { Auth } from "./components/Auth";
import { LogView } from "./components/LogView";
import { ProgressView } from "./components/ProgressView";
import { SettingsView } from "./components/SettingsView";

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

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [authView, setAuthView] = useState<"landing" | "auth">("landing");
  const [view, setView] = useState<"dashboard" | "scan" | "log" | "progress" | "settings">("dashboard");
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
      const response = await axios.get("http://localhost:8000/logs", {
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
      const response = await axios.get("http://localhost:8000/water", {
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
      const response = await axios.get("http://localhost:8000/settings", {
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
      await axios.post("http://localhost:8000/water", {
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

  return (
    <div className={`min-h-screen ${isAuthenticated || authView === "auth" ? "bg-vignette" : ""} ${isAuthenticated ? "pb-28" : ""}`}>
      {/* Header - Only on unauthenticated now, authenticated has inline headers */}

      <main className={isAuthenticated || authView === "auth" ? `mx-auto max-w-2xl px-5 ${isAuthenticated ? "pt-8" : "pt-0"}` : ""}>
        {!isAuthenticated ? (
          authView === "landing" ? (
            <Landing onGetStarted={() => setAuthView("auth")} onSignIn={() => setAuthView("auth")} />
          ) : (
            <Auth 
              onSignIn={(userData) => {
                setUser(userData);
                setIsAuthenticated(true);
              }} 
              onBack={() => setAuthView("landing")} 
            />
          )
        ) : (
          <>
            {view === "dashboard" && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">Today</p>
                    <h1 className="font-display text-4xl font-bold text-foreground">
                      Hello{user?.full_name ? `, ${user.full_name.split(' ')[0]}` : ''}
                    </h1>
                  </div>
                  <button onClick={() => setView("scan")} className="flex items-center gap-2 bg-calorie text-calorie-foreground px-4 py-2.5 rounded-full font-medium shadow-[var(--shadow-glow)] hover:opacity-90 transition">
                    <Camera className="h-4 w-4" />
                    <span className="text-sm">Scan Meal</span>
                  </button>
                </div>

                <div className="w-full mb-6">
                  <CalorieRing consumed={totals.calories} goal={goals.calories} size={300} stroke={22} />
                </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <MacroBar label="Protein" color="protein" value={totals.protein} goal={goals.protein} />
              <MacroBar label="Carbs" color="carbs" value={totals.carbs} goal={goals.carbs} />
              <MacroBar label="Fats" color="fats" value={totals.fats} goal={goals.fats} />
            </div>

            {/* Water Card */}
            <div className="bg-card border border-border p-6 rounded-[2rem] shadow-[var(--shadow-soft)] mt-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Droplet className="h-5 w-5 text-water" />
                  <span className="font-semibold text-foreground">Water</span>
                </div>
                <span className="text-sm font-medium text-muted-foreground">{waterMl} ml</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[250, 500, 750].map((ml) => (
                  <button
                    key={ml}
                    onClick={() => addWater(ml)}
                    disabled={addingWater !== null}
                    className="py-3 rounded-full border border-border text-xs font-medium hover:bg-muted/50 disabled:opacity-50 transition"
                  >
                    {addingWater === ml ? "Adding..." : `+${ml} ml`}
                  </button>
                ))}
              </div>
            </div>

            {/* Today's Log */}
            <div className="mt-8">
              <div className="flex items-center justify-between mb-4 px-2">
                <h3 className="font-display text-xl font-bold">Today's Log</h3>
                <button onClick={() => setView("log")} className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition">
                  <Plus className="h-4 w-4" /> Add
                </button>
              </div>
              {logs.length === 0 ? (
                <div className="bg-card border border-border p-8 rounded-[2rem] shadow-[var(--shadow-soft)] text-center text-sm text-muted-foreground">
                  No meals logged yet today. Tap <span className="text-calorie font-medium">Scan Meal</span> to begin.
                </div>
              ) : (
                <ul className="space-y-2">
                  {logs.map((log) => (
                    <li
                      key={log.id}
                      className="bg-card border border-border p-4 rounded-2xl shadow-[var(--shadow-soft)] flex items-center gap-3"
                    >
                      {log.image_url ? (
                        <img src={log.image_url} alt={log.name} className="h-12 w-12 rounded-xl object-cover" />
                      ) : (
                        <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center text-muted-foreground">
                          <Flame className="h-5 w-5" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-medium truncate">{log.name || "Unknown meal"}</span>
                          <span className="font-display tabular-nums shrink-0">{Math.round(log.calories || 0)} kcal</span>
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

        {view === "log" && (
          <LogView userId={user?.id} onLogAdded={fetchLogs} />
        )}

        {view === "progress" && (
          <ProgressView userId={user?.id} />
        )}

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
            onToggleTheme={() => setTheme(t => t === "light" ? "dark" : "light")}
          />
        )}
      </>
    )}
      </main>

      {/* Bottom Navigation */}
      {isAuthenticated && (
        <nav className="fixed bottom-0 left-0 right-0 bg-background/90 backdrop-blur-md border-t border-border pb-safe pt-3 pb-4 px-6 sm:px-12 flex items-center justify-between z-50 max-w-xl mx-auto">
          <button
            onClick={() => setView("dashboard")}
            className={`flex flex-col items-center gap-1.5 p-2 transition ${
              view === "dashboard" ? "text-calorie" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Home className="h-6 w-6" />
            <span className="text-[10px] font-medium">Home</span>
          </button>

          <button
            onClick={() => setView("scan")}
            className={`flex flex-col items-center gap-1.5 p-2 transition ${
              view === "scan" ? "text-calorie" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Camera className="h-6 w-6" />
            <span className="text-[10px] font-medium">Scan</span>
          </button>

          <button
            onClick={() => setView("log")}
            className={`flex flex-col items-center gap-1.5 p-2 transition ${
              view === "log" ? "text-calorie" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <List className="h-6 w-6" />
            <span className="text-[10px] font-medium">Log</span>
          </button>

          <button
            onClick={() => setView("progress")}
            className={`flex flex-col items-center gap-1.5 p-2 transition ${
              view === "progress" ? "text-calorie" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <TrendingUp className="h-6 w-6" />
            <span className="text-[10px] font-medium">Progress</span>
          </button>

          <button
            onClick={() => setView("settings")}
            className={`flex flex-col items-center gap-1.5 p-2 transition ${
              view === "settings" ? "text-calorie" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Settings className="h-6 w-6" />
            <span className="text-[10px] font-medium">Settings</span>
          </button>
        </nav>
      )}
    </div>
  );
}
