import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { radii, touchTargets } from "@inbox/ui-core";
import { fonts, useTheme } from "../theme/ThemeProvider";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: "md" | "sm";
  icon?: ReactNode;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  accessibilityLabel?: string;
}

/** Кнопки как на сайте: primary — вертикальный accent-градиент с свечением,
 * secondary — поверхность с фирменной кромкой, ghost/danger — tint. */
export function Button({
  label, onPress, variant = "secondary", size = "md", icon,
  disabled, loading, fullWidth, accessibilityLabel,
}: ButtonProps) {
  const { tokens, theme } = useTheme();
  const dark = theme === "dark";
  const height = size === "md" ? touchTargets.preferred : touchTargets.min;
  const isPrimary = variant === "primary";

  const textColor = isPrimary ? "#FFFFFF"
    : variant === "danger" ? tokens.danger
    : variant === "ghost" ? tokens.accent
    : tokens.text;

  const borderColor = variant === "secondary" ? tokens.borderStrong
    : variant === "danger" ? tokens.danger : "transparent";
  const bg = variant === "secondary" ? tokens.surface
    : variant === "danger" ? (dark ? "rgba(249,112,102,0.12)" : "rgba(180,35,24,0.08)")
    : "transparent";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        {
          height,
          borderRadius: radii.control,
          borderWidth: variant === "secondary" || variant === "danger" ? StyleSheet.hairlineWidth : 0,
          borderColor,
          backgroundColor: isPrimary ? tokens.accent : bg,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 16,
          opacity: disabled ? 0.5 : pressed ? 0.88 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
          ...(isPrimary && {
            shadowColor: tokens.accent,
            shadowOpacity: 0.4,
            shadowRadius: 9,
            shadowOffset: { width: 0, height: 4 },
            elevation: 6,
          }),
        },
        fullWidth && { alignSelf: "stretch" },
      ]}
    >
      {isPrimary && (
        <LinearGradient
          colors={[tokens.accent, tokens.accentHover]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius: radii.control }]}
        />
      )}
      <View style={st.row}>
        {loading ? (
          <ActivityIndicator size="small" color={isPrimary ? "#FFFFFF" : tokens.accent} />
        ) : (
          icon
        )}
        <Text
          numberOfLines={1}
          style={{ color: textColor, fontFamily: fonts.semibold, fontSize: size === "md" ? 15 : 13 }}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
});
