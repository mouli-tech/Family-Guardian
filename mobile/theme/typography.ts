import { StyleSheet } from "react-native";

// Note: Load these fonts via expo-font or Google Fonts in production.
// Falling back to system fonts for now.
export const fonts = {
  serif: "serif", // Playfair Display in production
  sans: "System", // Inter in production
  mono: "monospace", // JetBrains Mono in production
};

export const typography = StyleSheet.create({
  h1: { fontFamily: fonts.serif, fontSize: 28, fontWeight: "700", letterSpacing: -0.5 },
  h2: { fontFamily: fonts.serif, fontSize: 22, fontWeight: "700", letterSpacing: -0.3 },
  h3: { fontFamily: fonts.sans, fontSize: 18, fontWeight: "600" },
  body: { fontFamily: fonts.sans, fontSize: 15, fontWeight: "400", lineHeight: 22 },
  bodySmall: { fontFamily: fonts.sans, fontSize: 13, fontWeight: "400", lineHeight: 18 },
  label: { fontFamily: fonts.sans, fontSize: 12, fontWeight: "500", letterSpacing: 0.5, textTransform: "uppercase" },
  mono: { fontFamily: fonts.mono, fontSize: 13 },
  price: { fontFamily: fonts.mono, fontSize: 20, fontWeight: "700" },
});
