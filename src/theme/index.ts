import { Platform, TextStyle, ViewStyle } from "react-native";

export const colors = {
  bg: "#F4F8FD",
  surface: "#FFFFFF",
  surfaceAlt: "#EEF3FA",
  border: "#DDE6F2",
  borderStrong: "#C5D3E6",
  ink: "#0B1F44",
  inkSoft: "#33476A",
  muted: "#5A6B88",
  faint: "#8A99B2",
  primary: "#0B3C82",
  primaryDark: "#082C61",
  primarySoft: "#E8F0FC",
  accent: "#1E6FD9",
  teal: "#16A6A8",
  tealSoft: "#E1F5F4",
  danger: "#D92D20",
  dangerSoft: "#FDEEEE",
  warning: "#B54708",
  warningSoft: "#FEF3E2",
  success: "#18864A",
  successSoft: "#E2F5E9",
  info: "#1E6FD9",
  infoSoft: "#EAF2FD",
  white: "#FFFFFF",
  brandNavy: "#0D2F6B",
  brandTeal: "#16A2AE",
  overlay: "rgba(11,31,68,0.5)",
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 } as const;
export const radius = { sm: 8, md: 14, lg: 18, pill: 999 } as const;

export const type = {
  title: { fontSize: 27, lineHeight: 33, fontWeight: "800", color: colors.ink, letterSpacing: -0.5 },
  h2: { fontSize: 18, lineHeight: 24, fontWeight: "700", color: colors.ink },
  h3: { fontSize: 15, lineHeight: 21, fontWeight: "600", color: colors.ink },
  body: { fontSize: 15, lineHeight: 22, color: colors.inkSoft },
  small: { fontSize: 13, lineHeight: 18, color: colors.muted },
  caption: { fontSize: 12, lineHeight: 16, color: colors.faint },
  overline: { fontSize: 11, lineHeight: 14, fontWeight: "600", color: colors.muted, letterSpacing: 0.8, textTransform: "uppercase" },
  mono: { fontSize: 15, fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }), color: colors.ink },
} satisfies Record<string, TextStyle>;

export const shadow: ViewStyle = Platform.select({
  ios: { shadowColor: "#0B3C82", shadowOpacity: 0.07, shadowRadius: 10, shadowOffset: { width: 0, height: 2 } },
  android: { elevation: 1 },
  default: { boxShadow: "0 2px 8px rgba(11,60,130,0.07)" } as ViewStyle,
}) as ViewStyle;
