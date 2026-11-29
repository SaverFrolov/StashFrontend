import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { fonts, useTheme } from "../theme/ThemeProvider";

export type ButtonVariant = "primary" | "secondary" | "destructive" | "danger" | "ghost";
export interface ButtonProps {
  label: string; onPress?: () => void; variant?: ButtonVariant; size?: "md" | "sm" | "lg";
  icon?: ReactNode; disabled?: boolean; loading?: boolean; fullWidth?: boolean; accessibilityLabel?: string;
}
/** Точ-в-точ как на фото: градиент акцента + свечение, radius 16, белая подпись по центру. */
export function Button({ label, onPress, variant = "secondary", size = "md", icon, disabled, loading, fullWidth, accessibilityLabel }: ButtonProps) {
  const { tokens } = useTheme();
  const mult = size === "lg" ? 1.5 : size === "sm" ? 0.85 : 1;
  const destructive = variant === "destructive" || variant === "danger";
  const isPrimary = variant === "primary";
  const align = { alignSelf: fullWidth ? "stretch" : "flex-start" } as const;

  if (!isPrimary) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled: !!disabled }} disabled={disabled || loading} onPress={onPress} hitSlop={8}
        style={({ pressed }) => [{ minHeight: 44 * mult, paddingHorizontal: 12 * mult, borderRadius: 16, alignItems: "center", justifyContent: "center", opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }, align]}>
        <Text numberOfLines={1} style={{ color: destructive ? tokens.danger : tokens.accent, fontFamily: fonts.semibold, fontSize: size === "lg" ? 16 : size === "sm" ? 14 : 16, lineHeight: 22, textAlign: "center" }}>{label}</Text>
      </Pressable>
    );
  }

  const core = (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }} disabled={disabled || loading} onPress={onPress}
      style={({ pressed }) => [st.base, { minHeight: 56 * mult, paddingHorizontal: 24 * mult, borderRadius: 16, backgroundColor: tokens.accent, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }, align]}>
      <LinearGradient colors={[tokens.accentHover, tokens.accent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.4 }} style={[StyleSheet.absoluteFill, { borderRadius: 16 }]} />
      <View style={st.row}>
        {loading ? <ActivityIndicator size="small" color="#FFFFFF" /> : icon}
        <Text numberOfLines={1} style={{ color: "#FFFFFF", fontFamily: fonts.semibold, fontSize: size === "lg" ? 18 : size === "sm" ? 14 : 16, lineHeight: size === "lg" ? 24 : 22, includeFontPadding: false, textAlignVertical: "center", textAlign: "center" }}>{label}</Text>
      </View>
    </Pressable>
  );
  return (
    <View style={{ shadowColor: tokens.accent, shadowOpacity: 0.45, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 8, borderRadius: 16, ...align }}>
      {core}
    </View>
  );
}
export function ButtonRow({ children }: { children: ReactNode }) {
  const arr = Array.isArray(children) ? children : [children];
  return <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>{arr.map((c, i) => <View key={i}>{c}</View>)}</View>;
}
const st = StyleSheet.create({
  base: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
});
