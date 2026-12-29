import { useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { Eye, EyeOff } from "lucide-react";
import { ProfileGoalsWizard } from "./SettingsView";
import { API_BASE } from "../lib/api";

export function Auth({ onSignIn, onBack }: { onSignIn: (user: any) => void, onBack: () => void }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [pendingUser, setPendingUser] = useState<any>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    try {
      if (isSignUp) {
        const response = await axios.post(`${API_BASE}/signup`, {
          email,
          password,
          full_name: fullName
        });
        setPendingUser(response.data);
      } else {
        const response = await axios.post(`${API_BASE}/login`, {
          email,
          password
        });
        onSignIn(response.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || "Authentication failed");
    }
  };

  if (pendingUser) {
    return (
      <div className="min-h-dvh w-full flex items-center justify-center px-4 sm:px-6 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))]">
        <ProfileGoalsWizard
          userId={pendingUser.id}
          onDone={async () => {
            onSignIn(pendingUser);
          }}
        />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-dvh w-full px-4 sm:px-6 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))]">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md flex flex-col items-center"
      >
        <button onClick={onBack} className="flex items-center gap-3 mb-6 sm:mb-8 hover:opacity-80 transition">
          <div className="w-10 h-10 rounded-full bg-calorie shadow-[var(--shadow-glow)] flex items-center justify-center shrink-0" />
          <span className="font-display text-2xl font-bold">Macro</span>
        </button>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-2 sm:mb-3 text-center">
          {isSignUp ? "Create an account" : "Welcome back"}
        </h1>
        <p className="text-muted-foreground text-center mb-6">
          {isSignUp ? "Start tracking smarter today." : "Sign in to continue tracking."}
        </p>

        {error && (
          <div className="w-full bg-destructive/10 text-destructive text-sm px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="w-full flex flex-col space-y-5">
          {isSignUp && (
            <div className="flex flex-col space-y-2">
              <label className="text-sm font-medium text-foreground">Full Name</label>
              <input 
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-5 py-3 rounded-full border border-border bg-card focus:outline-none focus:ring-2 focus:ring-calorie/50 transition-shadow"
                placeholder="Enter your name"
              />
            </div>
          )}

          <div className="flex flex-col space-y-2">
            <label className="text-sm font-medium text-foreground">Email</label>
            <input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-3 rounded-full border border-border bg-card focus:outline-none focus:ring-2 focus:ring-calorie/50 transition-shadow"
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="flex flex-col space-y-2">
            <label className="text-sm font-medium text-foreground">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-3 rounded-full border border-border bg-card focus:outline-none focus:ring-2 focus:ring-calorie/50 transition-shadow pr-12"
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-foreground transition-colors focus:outline-none"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <button 
            type="submit"
            className="w-full py-4 mt-4 rounded-full bg-calorie text-calorie-foreground font-semibold shadow-[var(--shadow-glow)] hover:opacity-90 transition-opacity"
          >
            {isSignUp ? "Sign up" : "Sign in"}
          </button>
        </form>

        <p className="mt-8 text-sm text-muted-foreground text-center">
          {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
          <button 
            type="button" 
            onClick={() => { setIsSignUp(!isSignUp); setError(""); }}
            className="font-medium text-foreground hover:underline"
          >
            {isSignUp ? "Sign in" : "Sign up"}
          </button>
        </p>
      </motion.div>
    </div>
  );
}
