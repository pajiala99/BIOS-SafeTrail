import type { Lang } from "./types";

const AGO = {
  en: { never: "never", s: "s ago", min: " min ago", h: " h ago" },
  hi: { never: "कभी नहीं", s: " सेकंड पहले", min: " मिनट पहले", h: " घंटे पहले" },
};

export function ago(ts: number | null | undefined, lang: Lang = "en"): string {
  const w = AGO[lang];
  if (!ts) return w.never;
  const s = Math.max(0, Math.round(Date.now() / 1000 - ts));
  if (s < 60) return s + w.s;
  if (s < 3600) return Math.floor(s / 60) + w.min;
  return Math.floor(s / 3600) + w.h;
}

/** Unit names, so no Latin "m" or "s" is left inside a Hindi sentence. */
export const UNITS = {
  en: { m: "m", km: "km", s: "s", min: "m", mm: "mm", kmh: "km/h" },
  hi: { m: "मीटर", km: "किमी", s: "सेकंड", min: "मिनट", mm: "मिमी", kmh: "किमी/घंटा" },
};

/** The right form of a word for a count: noun(1, "trip") is "trip", noun(2, "trip") is "trips". */
export const noun = (n: number, one: string, many = `${one}s`) => (n === 1 ? one : many);

export function clock(ts: number | null | undefined): string {
  if (!ts) return "–";
  return new Date(ts * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function hm(ts: number | null | undefined): string {
  if (!ts) return "–";
  return new Date(ts * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function duration(s: number, lang: Lang = "en"): string {
  const u = UNITS[lang];
  if (s < 60) return `${Math.round(s)} ${u.s}`;
  return `${Math.floor(s / 60)} ${u.min} ${Math.round(s % 60)} ${u.s}`;
}

export function usd(v: number | null | undefined, digits = 5): string {
  return v === null || v === undefined ? "n/a" : `$${v.toFixed(digits)}`;
}

export function inr(v: number | null | undefined, rate: number): string {
  if (v === null || v === undefined) return "n/a";
  const r = v * rate;
  return r < 1 ? `${(r * 100).toFixed(1)} paise` : `₹${r.toFixed(2)}`;
}

export const KIND_LABEL: Record<string, string> = {
  landslide: "Landslide",
  red_zone: "Red zone",
  closed_trail: "Closed trail",
  restricted: "Restricted area",
  wildlife_core: "Wildlife core",
  flood: "Flood",
  crowd: "Crowd",
  custom: "Custom",
};

export function riskText(templates: Record<string, string> | undefined, key: string, value?: number): string {
  const t = templates?.[key] ?? key.replace("_", " ");
  return t.replace("{v}", value === undefined || value === null ? "" : String(Math.round(value * 10) / 10));
}

/** Short English labels for the responder screen (tourists get the full sentences from seed templates). */
export const RISK_SHORT: Record<string, string> = {
  thunderstorm: "Thunderstorm",
  heavy_rain: "Heavy rain {v} mm",
  rain: "Rain {v} mm",
  snow: "Snow {v} cm",
  wind: "Gusts {v} km/h",
  freezing: "Freezing {v} °C",
  cold: "Severe cold {v} °C",
  fog: "Fog",
};

