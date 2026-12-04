import { useEffect, useRef } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import { fonts, useTheme } from "../theme/ThemeProvider";
export interface FilterOption { value: string; label: string }
export function FilterBar({ value, onChange, condensed, options, progress }: { value: string; onChange: (v: any) => void; condensed?: boolean; options?: FilterOption[]; progress?: any }) {
  const { t } = useTranslation();
  const { tokens } = useTheme();
  const ref = useRef<any>(null);
  const pos = useRef<Record<string, number>>({});
  const opts = options ?? [
    { value: "all", label: t("feed.filterAll") },
    { value: "attention", label: t("feed.filterAttention") },
    { value: "link", label: t("feed.filterLinks") },
    { value: "text", label: t("feed.filterNotes") },
    { value: "file", label: t("feed.filterFiles") },
    { value: "audio", label: t("feed.filterAudio") },
  ];
  const green = (a: number) => `rgba(${tokens.accentRgb.join(",")},${a})`;
  useEffect(() => { const x = pos.current[value]; if (x != null) ref.current?.scrollTo({ x: Math.max(0, x - 16), animated: true }); }, [value]);
  return (
    <View style={{ backgroundColor: tokens.surface, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: tokens.border }}>
      <ScrollView ref={ref} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, paddingVertical: condensed ? 6 : 10 }}>
        {opts.map((o) => {
          const active = o.value === value;
          return (
            <Pressable key={o.value} accessibilityRole="button" accessibilityState={{ selected: active }} hitSlop={4}
              onLayout={(e) => { pos.current[o.value] = e.nativeEvent.layout.x; }} onPress={() => onChange(o.value)}
              style={[st.chip, condensed && { height: 30 }, { borderColor: active ? tokens.accent : green(0.3), backgroundColor: active ? green(0.18) : "transparent" }]}>
              <Text numberOfLines={1} style={{ color: active ? tokens.text : tokens.textTertiary, fontFamily: active ? fonts.semibold : fonts.medium, fontSize: 13 }}>{o.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <LinearGradient pointerEvents="none" colors={[tokens.surface, "rgba(0,0,0,0)"]} style={st.fadeL} />
      <LinearGradient pointerEvents="none" colors={["rgba(0,0,0,0)", tokens.surface]} style={st.fadeR} />
    </View>
  );
}
const st = StyleSheet.create({
  chip: { height: 36, borderRadius: 999, borderWidth: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 14 },
  fadeL: { position: "absolute", left: 0, top: 0, bottom: 0, width: 24 },
  fadeR: { position: "absolute", right: 0, top: 0, bottom: 0, width: 24 },
});
