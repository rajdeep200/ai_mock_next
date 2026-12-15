// lib/start-params.ts
// Reads the optional presets on /start-interview (`?level=hard&duration=15&company=Google&focus=binary_search`).
// Links from the landing page and blog posts use these. Anything invalid is ignored, never trusted.
import { FOCUS_KEYS } from "@/lib/insights";

export type StartLevel = "easy" | "medium" | "hard";

export type StartPreset = {
  level?: StartLevel;
  duration?: number;
  company?: string;
  focus?: string;
};

export const START_MIN_MINUTES = 5;
export const START_MAX_MINUTES = 45;
export const START_STEP_MINUTES = 5;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function parseStartParams(sp: Record<string, string | string[] | undefined>): StartPreset {
  const out: StartPreset = {};

  const level = first(sp.level)?.toLowerCase();
  if (level === "easy" || level === "medium" || level === "hard") out.level = level;

  const rawDuration = first(sp.duration);
  if (rawDuration && /^\d{1,2}$/.test(rawDuration)) {
    const n = Number(rawDuration);
    if (n >= START_MIN_MINUTES && n <= START_MAX_MINUTES && n % START_STEP_MINUTES === 0) out.duration = n;
  }

  const company = first(sp.company)?.trim().slice(0, 80);
  if (company) out.company = company;

  const focus = first(sp.focus);
  if (focus && (FOCUS_KEYS as readonly string[]).includes(focus)) out.focus = focus;

  return out;
}
