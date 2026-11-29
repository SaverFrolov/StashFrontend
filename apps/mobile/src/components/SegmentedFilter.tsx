import { Pressable, StyleSheet, Text, View } from "react-native";
import { fonts, useTheme } from "../theme/ThemeProvider";
export interface SegOption { value: string; label: string }
export function SegmentedFilter({ options, value, onChange, compact, ariaLabel, stack }: { options: SegOption[]; value: string; onChange: (v: string) => void; compact?: boolean; ariaLabel?: string; stack?: boolean }) {
  const { tokens } = useTheme();
  return (
    <View accessibilityLabel={ariaLabel} style={[st.wrap, { backgroundColor: `rgba(${tokens.accentRgb.join(",")},0.08)`, borderColor: `rgba(${tokens.accentRgb.join(",")},0.25)` }, stack && { flexDirection: "column" }]}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable key={o.value} accessibilityRole="tab" accessibilityState={{ selected: active }} onPress={() => onChange(o.value)}
            style={[st.seg, compact && { minHeight: 40 }, stack && { width: "100%" }, active && { backgroundColor: `rgba(${tokens.accentRgb.join(",")},0.18)`, borderColor: tokens.accent, borderWidth: 1, borderRadius: 9 }]}>
            <Text numberOfLines={2} style={{ color: active ? tokens.text : tokens.textTertiary, fontFamily: active ? fonts.semibold : fonts.medium, fontSize: 14, textAlign: "center", paddingHorizontal: 12 }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
const st = StyleSheet.create({
  wrap: { flexDirection: "row", padding: 4, borderRadius: 12, borderWidth: 1, gap: 4 },
  seg: { flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: 9 },
});
