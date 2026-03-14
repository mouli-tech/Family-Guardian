export const dark = {
  // Backgrounds
  bg: "#09090b",
  bgCard: "rgba(255,255,255,0.03)",
  bgCardBorder: "rgba(255,255,255,0.06)",
  bgElevated: "#131316",
  bgInput: "rgba(255,255,255,0.05)",

  // Text
  text: "#fafaf9",
  textSecondary: "#a1a1aa",
  textMuted: "#71717a",

  // Brand — amber/orange
  accent: "#f59e0b",
  accentMuted: "rgba(245,158,11,0.15)",
  accentText: "#fbbf24",

  // Approver identity — violet
  violet: "#8b5cf6",
  violetMuted: "rgba(139,92,246,0.15)",
  violetText: "#a78bfa",

  // Status
  success: "#22c55e",
  successMuted: "rgba(34,197,94,0.15)",
  danger: "#ef4444",
  dangerMuted: "rgba(239,68,68,0.15)",
  warning: "#f59e0b",

  // Misc
  border: "rgba(255,255,255,0.08)",
  overlay: "rgba(0,0,0,0.6)",
  shimmer: "rgba(255,255,255,0.05)",
};

export const light = {
  // Backgrounds
  bg: "#f7f6f3",
  bgCard: "rgba(255,255,255,0.8)",
  bgCardBorder: "rgba(0,0,0,0.06)",
  bgElevated: "#ffffff",
  bgInput: "rgba(0,0,0,0.04)",

  // Text
  text: "#1c1917",
  textSecondary: "#57534e",
  textMuted: "#a8a29e",

  // Brand — deeper amber
  accent: "#cc5500",
  accentMuted: "rgba(204,85,0,0.1)",
  accentText: "#cc5500",

  // Approver identity — deeper violet
  violet: "#7c5cbf",
  violetMuted: "rgba(124,92,191,0.1)",
  violetText: "#7c5cbf",

  // Status
  success: "#16a34a",
  successMuted: "rgba(22,163,74,0.1)",
  danger: "#dc2626",
  dangerMuted: "rgba(220,38,38,0.1)",
  warning: "#d97706",

  // Misc
  border: "rgba(0,0,0,0.08)",
  overlay: "rgba(0,0,0,0.3)",
  shimmer: "rgba(0,0,0,0.03)",
};

export type ThemeColors = typeof dark;
