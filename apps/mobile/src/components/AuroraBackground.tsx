import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "../theme/ThemeProvider";

/** Сплошной фирменный фон + мягкое свечение; никогда не прозрачный. */
export function AuroraBackground() {
  const { tokens, theme } = useTheme();
  const dark = theme === "dark";
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: tokens.bg }]}>
      <LinearGradient
        colors={[dark ? "rgba(63,181,155,0.12)" : "rgba(14,124,102,0.10)", "rgba(0,0,0,0)"]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 0.7 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={["rgba(0,0,0,0)", dark ? "rgba(6,95,70,0.18)" : "rgba(134,239,172,0.20)"]}
        start={{ x: 0.5, y: 0.6 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}
