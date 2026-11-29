import { cloneElement, isValidElement, type ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { fonts, useTheme } from "../theme/ThemeProvider";

export type ButtonVariant = "primary" | "secondary" | "destructive" | "danger" | "ghost";
export interface ButtonProps {
  label: string; onPress?: () => void; variant?: ButtonVariant; size?: "md" | "sm";
  icon?: ReactNode; disabled?: boolean; loading?: boolean; fullWidth?: boolean; accessibilityLabel?: string;
}
export function Button({ label, onPress, variant = "secondary", size = "md", icon, disabled, loading, fullWidth, accessibilityLabel }: ButtonProps) {
  const { tokens } = useTheme();
  const sm = size === "sm";
  const isPrimary = variant === "primary";
  const destructive = variant === "destructive" || variant === "danger";
  const labelColor = isPrimary ? "#FFFFFF" : destructive ? tokens.danger : tokens.accent;
  const border = variant === "secondary" ? tokens.accent : destructive ? tokens.danger : "transparent";
  const bg = variant === "secondary" ? `rgba(${tokens.accentRgb.join(",")},0.06)` : "transparent";
  const core = (
    <Pressable
      accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }} disabled={disabled || loading} onPress={onPress}
      hitSlop={variant === "ghost" ? 8 : undefined}
      style={({ pressed }) => [st.base, {
        minHeight: sm ? 44 : 48, paddingHorizontal: sm ? 14 : 20, paddingVertical: 12, borderRadius: 10, width: fullWidth ? "100%" : undefined,
        backgroundColor: isPrimary ? "#0E7C66" : bg,
        borderWidth: variant === "secondary" || destructive ? 1 : 0, borderColor: border,
        opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
      }, fullWidth && { alignSelf: "stretch" }]}
    >
      {isPrimary && <LinearGradient colors={["#0E7C66", "#0A6552"]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={[StyleSheet.absoluteFill, { borderRadius: 10 }]} />}
      <View style={st.row}>
        {loading ? <ActivityIndicator size="small" color={isPrimary ? "#FFF" : tokens.accent} /> : icon}
        <Text numberOfLines={1} style={{ color: labelColor, fontFamily: fonts.semibold, fontSize: sm ? 15 : 16, lineHeight: 22, includeFontPadding: false, textAlignVertical: "center" }}>{label}</Text>
      </View>
    </Pressable>
  );
  if (!isPrimary) return core;
  return <View style={{ shadowColor: tokens.accent, shadowOpacity: 0.4, shadowRadius: 9, shadowOffset: { width: 0, height: 4 }, elevation: 6, borderRadius: 10, alignSelf: fullWidth ? "stretch" : "flex-start" }}>{core}</View>;
}
export function ButtonRow({ children }: { children: ReactNode }) {
  const arr = Array.isArray(children) ? children : [children];
  return (
    <View style={{ flexDirection: "row", gap: 12 }}>
      {arr.map((c, i) => (
        <View key={i} style={{ flex: 1 }}>
          {isValidElement(c) ? cloneElement(c as any, { fullWidth: true }) : c}
        </View>
      ))}
    </View>
  );
}
const st = StyleSheet.create({
  base: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
});
