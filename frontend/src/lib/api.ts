/**
 * Shared API base URL for all backend requests.
 *
 * In production (Vercel), set the VITE_API_URL environment variable to your
 * Render backend URL, e.g. https://meal-vision-quest.onrender.com
 *
 * In local development the variable can be omitted; the fallback points to
 * the default FastAPI dev server.
 */
export const API_BASE: string =
  import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "") || "http://localhost:8000";

