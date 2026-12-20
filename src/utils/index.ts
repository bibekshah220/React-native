import { Alert, Platform } from "react-native";
import type { LabResult, RecordCategory, SugarContext } from "@/src/types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const fmtDate = (iso: string) => {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};
export const fmtDate2 = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};
export const fmtSize = (kb?: number) => (kb === undefined ? "" : kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);
export const modality = (title: string) =>
  /x-?ray/i.test(title) ? "xray" : /\bCT\b/.test(title) ? "ct" : /MRI/.test(title) ? "mri" : /ultrasound|USG/i.test(title) ? "ultrasound" : "other";
export const fmtShort = (iso: string) => {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};
export const fmtMonth = (iso: string) => {
  const d = new Date(iso);
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};
export const fmtTime = (iso: string) => {
  const d = new Date(iso);
  const h = d.getHours();
  return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
export const fmtClock = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
export const todayKey = () => new Date().toISOString().slice(0, 10);

export const relative = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.round(diff / 60000);
  if (min < 1) return "Just now";
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d === 1) return "Yesterday";
  if (d < 7) return `${d} days ago`;
  return fmtDate(iso);
};

export const timeLeft = (iso: string) => {
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return "Expired";
  const h = Math.floor(ms / 3600000);
  if (h < 24) return `${h} h left`;
  return `${Math.floor(h / 24)} days left`;
};

export const ageFrom = (dob: string) => {
  const b = new Date(dob);
  const n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--;
  return a;
};

export const isValidDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s).getTime()) && new Date(s) <= new Date();

export const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

export const categoryLabel: Record<RecordCategory, string> = {
  lab: "Lab report",
  radiology: "Radiology",
  prescription: "Prescription",
  discharge: "Discharge summary",
  diagnosis: "Diagnosis",
};

export type Level = "normal" | "low" | "high";
export const labLevel = (r: LabResult): Level =>
  r.low !== undefined && r.value < r.low ? "low" : r.high !== undefined && r.value > r.high ? "high" : "normal";
export const rangeText = (r: LabResult) =>
  r.low !== undefined && r.high !== undefined ? `${r.low}–${r.high}` : r.high !== undefined ? `< ${r.high}` : r.low !== undefined ? `≥ ${r.low}` : "—";

// ACC/AHA 2017 adult categories. Display aid only, not a diagnosis.
export const bpCategory = (s: number, d: number) => {
  if (s > 180 || d > 120) return { label: "Very high — seek care", tone: "danger" as const };
  if (s >= 140 || d >= 90) return { label: "High (stage 2)", tone: "danger" as const };
  if (s >= 130 || d >= 80) return { label: "High (stage 1)", tone: "warning" as const };
  if (s >= 120) return { label: "Elevated", tone: "warning" as const };
  if (s < 90 || d < 60) return { label: "Low", tone: "info" as const };
  return { label: "Normal", tone: "success" as const };
};

// ADA plasma glucose thresholds (mg/dL). Display aid only, not a diagnosis.
export const sugarCategory = (v: number, c: SugarContext) => {
  if (v < 70) return { label: "Low", tone: "danger" as const };
  if (c === "fasting") {
    if (v <= 99) return { label: "In range", tone: "success" as const };
    if (v <= 125) return { label: "Above range", tone: "warning" as const };
    return { label: "High", tone: "danger" as const };
  }
  if (v < 140) return { label: "In range", tone: "success" as const };
  if (v < 200) return { label: "Above range", tone: "warning" as const };
  return { label: "High", tone: "danger" as const };
};

export const confirm = (title: string, message: string, action: string, onYes: () => void, destructive = true) => {
  if (Platform.OS === "web") {
    if (window.confirm(`${title}\n\n${message}`)) onYes();
    return;
  }
  Alert.alert(title, message, [
    { text: "Cancel", style: "cancel" },
    { text: action, style: destructive ? "destructive" : "default", onPress: onYes },
  ]);
};

export const notify = (title: string, message: string) => {
  if (Platform.OS === "web") window.alert(`${title}\n\n${message}`);
  else Alert.alert(title, message);
};

export const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
