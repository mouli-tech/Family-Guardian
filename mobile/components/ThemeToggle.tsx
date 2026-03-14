import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { useTheme } from "../hooks/useTheme";

export function ThemeToggle() {
  const { isDark, toggle } = useTheme();

  return (
    <TouchableOpacity onPress={toggle} style={styles.button}>
      <Text style={styles.icon}>{isDark ? "\u2600\uFE0F" : "\uD83C\uDF19"}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  icon: { fontSize: 22 },
});
