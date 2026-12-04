import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { fonts, useTheme } from "../theme/ThemeProvider";

export type ButtonVariant = "primary" | "secondary" | "destructive" | "danger" | "ghost";
export interface ButtonProps {
  label: string; onPress?: () => void; variant?: ButtonVariant; size?: "md" | "sm";
  icon?: ReactNode; disabled?: boolean; loading?: boolean; fullWidth?: boolean; accessibilityLabel?: string;
}
// Размеры кнопки — константы в файле (цвета остаются в токенах).
const SZ = { md: { minH: 48, padH: 16, padV: 12, font: 16, line: 22 }, sm: { minH: 44, padH: 14, padV: 10, font: 15, line: 20 } };

export function Button({ label, onPress, variant = "secondary", size = "md", icon, disabled, loading, fullWidth, accessibilityLabel }: ButtonProps) {
  const { tokens } = useTheme();
  const sz = size === "sm" ? SZ.sm : SZ.md;
  const isPrimary = variant === "primary";
  const destructive = variant === "destructive" || variant === "danger";
  const align: { alignSelf: "stretch" | "flex-start" } = fullWidth ? { alignSelf: "stretch" } : { alignSelf: "flex-start" };

  const row = (
    <View style={st.row}>
      {loading ? <ActivityIndicator size="small" color={isPrimary ? "#FFFFFF" : tokens.accent} /> : icon}
      <Text numberOfLines={1} maxFontSizeMultiplier={1.2}
        style={{ color: isPrimary ? "#FFFFFF" : destructive ? tokens.danger : tokens.accent, fontFamily: fonts.semibold, fontSize: sz.font, lineHeight: sz.line, includeFontPadding: false, textAlignVertical: "center", textAlign: "center" }}>
        {label}
      </Text>
    </View>
  );

  // ghost / secondary / destructive — текст без фона, но с теми же minHeight и отступами
  if (!isPrimary) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled: !!disabled }} disabled={disabled || loading} onPress={onPress} hitSlop={8}
        style={({ pressed }) => [st.base, { minHeight: sz.minH, paddingHorizontal: 16, paddingVertical: sz.padV, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }, align]}>
        {row}
      </Pressable>
    );
  }

  // primary: размер и центрирование на Pressable, градиент растянут absoluteFill
  const core = (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }} disabled={disabled || loading} onPress={onPress}
      style={({ pressed }) => [st.base, { minHeight: sz.minH, paddingHorizontal: sz.padH, paddingVertical: sz.padV, borderRadius: 10, backgroundColor: tokens.accent, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }, align]}>
      <LinearGradient colors={[tokens.accentHover, tokens.accent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.3 }} style={[StyleSheet.absoluteFill, { borderRadius: 10 }]} />
      {row}
    </Pressable>
  );
  // тень на внешней обёртке без overflow hidden, чтобы не обрезалась
  return <View style={{ shadowColor: tokens.accent, shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6, borderRadius: 10, ...align }}>{core}</View>;
}
export function ButtonRow({ children }: { children: ReactNode }) {
  const arr = Array.isArray(children) ? children : [children];
  return <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>{arr.map((c, i) => <View key={i}>{c}</View>)}</View>;
}
const st = StyleSheet.create({
  base: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
});
