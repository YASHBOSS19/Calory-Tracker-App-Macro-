import { useState } from "react";
import axios from "axios";
import { Camera, Loader2, Sparkles, Upload, X } from "lucide-react";
import { motion } from "framer-motion";
import { API_BASE } from "../lib/api";

type AnalysisResult = {
  name: string;
  portion: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fats_g: number;
  confidence: "low" | "medium" | "high";
};

type MealScannerProps = {
  onScanComplete: () => void;
  userId?: number | string;
};

export function MealScanner({ onScanComplete, userId }: MealScannerProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setResult(null);
    setError(null);

    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.onerror = () => setError("Could not read the selected image.");
    reader.readAsDataURL(selectedFile);
  };

  const clearImage = () => {
    setPreview(null);
    setResult(null);
    setError(null);
  };

  const handleScan = async () => {
    if (!preview) return;
    setAnalyzing(true);
    setError(null);

    try {
      const response = await axios.post<AnalysisResult>(`${API_BASE}/scan`, {
        image_data_url: preview,
      });
      setResult(response.data);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to analyze meal. Please try again."));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;
    if (!userId) {
      setError("Please sign in again before saving this meal.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await axios.post(`${API_BASE}/logs`, {
        user_id: Number(userId),
        name: result.name,
        portion: result.portion,
        calories: result.calories,
        protein_g: result.protein_g,
        carbs_g: result.carbs_g,
        fats_g: result.fats_g,
      });
      clearImage();
      onScanComplete();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save meal. Please try again."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col items-center w-full max-w-md lg:max-w-3xl mx-auto mt-2 sm:mt-4">
      <div className="text-center mb-6 sm:mb-8">
        <h2 className="font-display text-2xl sm:text-3xl font-bold mb-2">Scan a Meal</h2>
        <p className="text-muted-foreground text-sm">
          Upload or take a photo and AI will estimate the nutrition.
        </p>
      </div>

      {!preview ? (
        <div className="w-full max-w-lg">
          <div className="flex flex-col items-center justify-center w-full h-56 sm:h-64 lg:h-72 border-2 border-dashed border-border rounded-[2rem] bg-muted/10 mb-5 sm:mb-6 px-4 text-center">
            <Sparkles className="w-10 h-10 mb-3 text-calorie" />
            <p className="text-sm font-medium text-muted-foreground">
              Tap below to add your meal photo
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 w-full">
            <label className="flex items-center justify-center gap-2 py-3.5 sm:py-4 px-4 rounded-full border border-border bg-card hover:bg-muted/50 transition cursor-pointer font-medium shadow-[var(--shadow-soft)]">
              <Camera className="h-5 w-5 shrink-0" />
              <span>Take Photo</span>
              <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileChange} />
            </label>

            <label className="flex items-center justify-center gap-2 py-3.5 sm:py-4 px-4 rounded-full border border-border bg-card hover:bg-muted/50 transition cursor-pointer font-medium shadow-[var(--shadow-soft)]">
              <Upload className="h-5 w-5 shrink-0" />
              <span>Upload</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            </label>
          </div>
        </div>
      ) : (
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6 items-start">
          <div className="relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative h-56 sm:h-64 lg:h-80 rounded-[2rem] overflow-hidden border border-border shadow-[var(--shadow-soft)]"
            >
              <img src={preview} alt="Meal preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={clearImage}
                aria-label="Remove meal photo"
                className="absolute top-3 right-3 p-2 bg-background/90 backdrop-blur-sm border border-border rounded-full shadow-md hover:bg-muted transition"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          </div>

          <div className="w-full space-y-4">
            {error && <p className="text-sm text-center text-destructive">{error}</p>}

            {!result ? (
              <button
                type="button"
                onClick={handleScan}
                disabled={analyzing}
                className="w-full flex items-center justify-center gap-2 rounded-full bg-calorie text-calorie-foreground py-4 font-semibold hover:opacity-90 disabled:opacity-50 transition shadow-[var(--shadow-glow)]"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    Analyze with AI
                  </>
                )}
              </button>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl bg-card border border-border p-4 sm:p-5 space-y-4 shadow-[var(--shadow-soft)]"
              >
                <div>
                  <div className="text-xs uppercase tracking-widest text-muted-foreground">Detected</div>
                  <div className="font-display text-xl font-semibold break-words">{result.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {result.portion} &middot; confidence: {result.confidence}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 text-center">
                  <Stat label="kcal" value={Math.round(result.calories)} color="calorie" />
                  <Stat label="P (g)" value={Math.round(result.protein_g)} color="protein" />
                  <Stat label="C (g)" value={Math.round(result.carbs_g)} color="carbs" />
                  <Stat label="F (g)" value={Math.round(result.fats_g)} color="fats" />
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full rounded-full bg-calorie text-calorie-foreground py-4 font-semibold hover:opacity-90 disabled:opacity-50 transition shadow-[var(--shadow-glow)]"
                >
                  {saving ? "Saving..." : "Add to Today's Log"}
                </button>
              </motion.div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-2xl bg-muted/50 py-3">
      <div className="font-display text-lg font-semibold tabular-nums" style={{ color: `var(--color-${color})` }}>
        {value}
      </div>
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
    </div>
  );
}

function getErrorMessage(err: unknown, fallback: string) {
  if (!axios.isAxiosError(err)) return fallback;
  const detail = err.response?.data?.detail;
  return typeof detail === "string" ? detail : fallback;
}
