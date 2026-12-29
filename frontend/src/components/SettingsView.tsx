import { useState } from "react";
import axios from "axios";
import { LogOut, Moon, Sun } from "lucide-react";
import { API_BASE } from "../lib/api";
import { PageHeader } from "./PageHeader";

type Activity = "sedentary" | "light" | "moderate" | "active" | "very_active";
type Goal = "lose" | "maintain" | "gain";
type Gender = "male" | "female" | "other";

type Goals = {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  tdee: number;
};

type SettingsViewProps = {
  user: any;
  goals: Goals;
  onSettingsSaved: () => void;
  onSignOut: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
};

const STEPS = ["About you", "Body", "Activity", "Goal"] as const;

const ACTIVITY_OPTIONS: { key: Activity; title: string; subtitle: string }[] = [
  { key: "sedentary", title: "Sedentary", subtitle: "little to no exercise" },
  { key: "light", title: "Light", subtitle: "1-3 days/week" },
  { key: "moderate", title: "Moderate", subtitle: "3-5 days/week" },
  { key: "active", title: "Active", subtitle: "6-7 days/week" },
  { key: "very_active", title: "Very Active", subtitle: "physical job or 2x/day" },
];

const GOAL_OPTIONS: { key: Goal; title: string; subtitle: string }[] = [
  { key: "lose", title: "Lose weight", subtitle: "-500 kcal/day" },
  { key: "maintain", title: "Maintain weight", subtitle: "Match TDEE" },
  { key: "gain", title: "Gain muscle", subtitle: "+350 kcal/day" },
];

const ACTIVITY_MULTIPLIER: Record<Activity, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export function SettingsView({
  user,
  goals,
  onSettingsSaved,
  onSignOut,
  theme,
  onToggleTheme,
}: SettingsViewProps) {
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (editing) {
    return (
      <ProfileGoalsWizard
        userId={user?.id}
        onDone={async () => {
          await onSettingsSaved();
          setEditing(false);
          setMessage("Profile saved");
        }}
      />
    );
  }

  return (
    <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PageHeader
        eyebrow="Preferences"
        title="Settings"
        subtitle="Manage your account, daily targets, and appearance."
      />

      {message && (
        <div className="rounded-2xl border border-calorie/20 bg-calorie/10 px-4 py-3 text-sm text-foreground">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-6 items-start">
        <div className="lg:col-span-6 space-y-4 sm:space-y-5">
          <div className="rounded-3xl bg-card border border-border p-4 sm:p-5 shadow-[var(--shadow-soft)]">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Account</div>
            <div className="font-medium mt-1 break-all">{user?.email || "No email"}</div>
          </div>

          <div className="rounded-3xl bg-card border border-border p-4 sm:p-5 shadow-[var(--shadow-soft)] grid grid-cols-1 min-[340px]:grid-cols-2 gap-4">
            <div className="min-w-0">
              <div className="text-xs uppercase tracking-widest text-muted-foreground">TDEE</div>
              <div className="font-display text-2xl font-semibold tabular-nums mt-0.5">{goals.tdee || "-"}</div>
            </div>
            <div className="min-w-0">
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Daily target</div>
              <div className="font-display text-2xl font-semibold tabular-nums mt-0.5">{goals.calories || "-"}</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-3 sm:space-y-4">
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-full rounded-2xl bg-card border border-border p-4 sm:p-5 shadow-[var(--shadow-soft)] flex items-center justify-between gap-3 hover:bg-accent text-left"
          >
            <div className="flex items-center gap-3 min-w-0">
              {theme === "dark" ? <Moon className="h-5 w-5 shrink-0" /> : <Sun className="h-5 w-5 shrink-0" />}
              <span className="font-medium">Appearance</span>
            </div>
            <span className="text-sm text-muted-foreground capitalize shrink-0">{theme} mode</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMessage(null);
              setEditing(true);
            }}
            className="w-full rounded-full h-12 border border-border bg-card font-medium hover:bg-accent shadow-[var(--shadow-soft)]"
          >
            Edit profile & goals
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="w-full rounded-full h-12 border border-border bg-card text-destructive font-medium hover:bg-destructive/10 shadow-[var(--shadow-soft)] flex items-center justify-center gap-2"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

export function ProfileGoalsWizard({ userId, onDone }: { userId?: number | string; onDone: () => Promise<void> }) {
  const [step, setStep] = useState(0);
  const [age, setAge] = useState(28);
  const [gender, setGender] = useState<Gender>("male");
  const [weight, setWeight] = useState(75);
  const [height, setHeight] = useState(175);
  const [activity, setActivity] = useState<Activity>("moderate");
  const [goal, setGoal] = useState<Goal>("maintain");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tdee = calcTDEE({ weight_kg: weight, height_cm: height, age, gender, activity });
  const calorieGoal = calorieGoalFromTDEE(tdee, goal);
  const macros = macroGoals(calorieGoal);

  async function finish() {
    if (!userId) {
      setError("Please sign in again before saving profile.");
      return;
    }

    setBusy(true);
    setError(null);

    try {
      await axios.put(`${API_BASE}/settings`, {
        user_id: Number(userId),
        tdee,
        calorie_goal: calorieGoal,
        protein_goal_g: macros.protein_g,
        carbs_goal_g: macros.carbs_g,
        fats_goal_g: macros.fats_g,
      });
      await axios.post(`${API_BASE}/weight-logs`, {
        user_id: Number(userId),
        weight_kg: weight,
      });
      await onDone();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save profile."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[min(34rem,calc(100dvh-10rem))] w-full max-w-md flex-col pb-6 pt-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex gap-1.5 mb-8">
        {STEPS.map((_, index) => (
          <div
            key={index}
            className={`h-1 flex-1 rounded-full transition-colors ${
              index <= step ? "bg-calorie" : "bg-muted"
            }`}
          />
        ))}
      </div>

      <div className="flex-1">
        <h1 className="font-display text-3xl font-semibold">{STEPS[step]}</h1>

        {error && (
          <div className="mt-5 rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {step === 0 && (
          <div className="mt-8 space-y-6">
            <p className="text-muted-foreground text-sm">Tell us a bit about yourself.</p>
            <NumberInput label="Age" value={age} min={13} max={100} onChange={setAge} autoFocus />
            <div>
              <div className="text-sm font-medium mb-2">Gender</div>
              <div className="grid grid-cols-3 gap-2">
                {(["male", "female", "other"] as Gender[]).map((item) => (
                  <Pill key={item} active={gender === item} onClick={() => setGender(item)}>
                    {item[0].toUpperCase() + item.slice(1)}
                  </Pill>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="mt-8 space-y-6">
            <p className="text-muted-foreground text-sm">Your current measurements.</p>
            <NumberInput label="Weight (kg)" value={weight} min={30} max={300} step="0.1" onChange={setWeight} />
            <NumberInput label="Height (cm)" value={height} min={100} max={250} onChange={setHeight} />
          </div>
        )}

        {step === 2 && (
          <div className="mt-8 space-y-3">
            <p className="text-muted-foreground text-sm mb-4">How active are you?</p>
            {ACTIVITY_OPTIONS.map((option) => (
              <ChoiceCard
                key={option.key}
                active={activity === option.key}
                title={option.title}
                subtitle={option.subtitle}
                onClick={() => setActivity(option.key)}
              />
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="mt-8 space-y-3">
            <p className="text-muted-foreground text-sm mb-4">What's your goal?</p>
            {GOAL_OPTIONS.map((option) => (
              <ChoiceCard
                key={option.key}
                active={goal === option.key}
                title={option.title}
                subtitle={option.subtitle}
                onClick={() => setGoal(option.key)}
              />
            ))}

            <div className="mt-6 rounded-2xl bg-card border border-border p-5">
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Your daily target</div>
              <div className="font-display text-4xl font-semibold mt-1 tabular-nums">{calorieGoal} kcal</div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3">
        {step > 0 && (
          <button
            type="button"
            onClick={() => setStep((current) => current - 1)}
            className="rounded-full h-12 border border-border font-medium hover:bg-accent"
          >
            Back
          </button>
        )}
        {step < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={() => setStep((current) => current + 1)}
            className={`${step === 0 ? "col-span-2" : ""} rounded-full h-12 bg-calorie text-calorie-foreground font-medium hover:opacity-90`}
          >
            Continue
          </button>
        ) : (
          <button
            type="button"
            onClick={finish}
            disabled={busy}
            className="rounded-full h-12 bg-calorie text-calorie-foreground font-medium hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Saving..." : "Start tracking"}
          </button>
        )}
      </div>
    </div>
  );
}

function NumberInput({
  label,
  value,
  min,
  max,
  step,
  autoFocus,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: string;
  autoFocus?: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        autoFocus={autoFocus}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-calorie/50"
      />
    </label>
  );
}

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full h-11 px-2 text-xs sm:text-sm font-medium border transition truncate ${
        active ? "bg-calorie text-calorie-foreground border-calorie" : "border-border hover:bg-accent"
      }`}
    >
      {children}
    </button>
  );
}

function ChoiceCard({
  active,
  title,
  subtitle,
  onClick,
}: {
  active: boolean;
  title: string;
  subtitle: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative w-full rounded-[1.5rem] border p-4 pr-9 text-left transition ${
        active ? "border-calorie bg-calorie/5" : "border-border hover:bg-accent"
      }`}
    >
      <div className="font-semibold">{title}</div>
      <div className="text-xs text-muted-foreground mt-1">{subtitle}</div>
      {active && <span className="absolute right-4 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-calorie" />}
    </button>
  );
}

function calcTDEE(p: { weight_kg: number; height_cm: number; age: number; gender: Gender; activity: Activity }) {
  const base = 10 * p.weight_kg + 6.25 * p.height_cm - 5 * p.age;
  const bmr = p.gender === "female" ? base - 161 : base + 5;
  return Math.round(bmr * ACTIVITY_MULTIPLIER[p.activity]);
}

function calorieGoalFromTDEE(tdee: number, goal: Goal) {
  if (goal === "lose") return Math.round(tdee - 500);
  if (goal === "gain") return Math.round(tdee + 350);
  return tdee;
}

function macroGoals(calories: number) {
  return {
    protein_g: Math.round((calories * 0.3) / 4),
    carbs_g: Math.round((calories * 0.4) / 4),
    fats_g: Math.round((calories * 0.3) / 9),
  };
}

function getErrorMessage(err: unknown, fallback: string) {
  if (!axios.isAxiosError(err)) return fallback;
  const detail = err.response?.data?.detail;
  return typeof detail === "string" ? detail : fallback;
}
