import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useTranslation } from "react-i18next";
import { Sparkles } from "lucide-react-native";
import { fonts, useTheme } from "../theme/ThemeProvider";
import { mmkv } from "../storage";

const KEY = "onboarding.v1";
const COPY = {
  ru: { skip: "Пропустить", next: "Дальше", start: "Начать", slides: [
    ["Сохраняй что угодно", "Ссылки, заметки, PDF, DOCX, аудио и видео — в одном месте."],
    ["ИИ разберёт сам", "Краткая аннотация и теги для каждого материала."],
    ["Ищи по смыслу", "Поиск понимает запрос, а не только совпадение слов."],
    ["Спроси архив", "Задай вопрос — получи ответ с цитатами из сохранённого."],
  ]},
  en: { skip: "Skip", next: "Next", start: "Start", slides: [
    ["Capture anything", "Links, notes, PDF, DOCX, audio and video in one place."],
    ["AI digests it", "A short summary and tags for every item."],
    ["Search by meaning", "Understands your query, not just word matches."],
    ["Ask your archive", "Get an answer with citations from what you saved."],
  ]},
};

export function Onboarding() {
  const { i18n } = useTranslation();
  const { tokens } = useTheme();
  const { width } = useWindowDimensions();
  const lang = String(i18n.language || "ru").startsWith("en") ? "en" : "ru";
  const c = COPY[lang];
  const [open, setOpen] = useState(() => !mmkv.getString(KEY));
  const [idx, setIdx] = useState(0);
  if (!open) return null;
  const done = () => { mmkv.set(KEY, "1"); setOpen(false); };
  const last = idx === c.slides.length - 1;

  return (
    <Modal transparent animationType="fade" visible={open} onRequestClose={done}>
      <View style={[st.root, { backgroundColor: tokens.bg ?? tokens.surface }]}>
        <View style={st.top}>
          <View style={[st.badge, { backgroundColor: tokens.accentSubtle }]}>
            <Sparkles size={16} color={tokens.accent} />
          </View>
          <Pressable onPress={done} hitSlop={8}><Text style={{ color: tokens.textTertiary, fontFamily: fonts.medium }}>{c.skip}</Text></Pressable>
        </View>
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => setIdx(Math.round(e.nativeEvent.contentOffset.x / width))}>
          {c.slides.map(([title, body], i) => (
            <View key={i} style={[st.slide, { width }]}>
              <Text style={{ color: tokens.textTertiary, fontFamily: fonts.medium, fontSize: 12, letterSpacing: 1.4 }}>
                {String(i + 1).padStart(2, "0")} / {String(c.slides.length).padStart(2, "0")}
              </Text>
              <Text style={{ color: tokens.text, fontFamily: fonts.semibold, fontSize: 30, lineHeight: 36, marginTop: 12 }}>{title}</Text>
              <Text style={{ color: tokens.textSecondary, fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, marginTop: 10 }}>{body}</Text>
            </View>
          ))}
        </ScrollView>
        <View style={st.bottom}>
          <View style={st.dots}>
            {c.slides.map((_, i) => (
              <View key={i} style={[st.dot, { backgroundColor: i === idx ? tokens.accent : tokens.border, width: i === idx ? 22 : 8 }]} />
            ))}
          </View>
          <Pressable style={[st.cta, { backgroundColor: tokens.accent }]}
            onPress={() => (last ? done() : setIdx(idx + 1))}>
            <Text style={{ color: "#FFFFFF", fontFamily: fonts.semibold }}>{last ? c.start : c.next}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, paddingTop: 60, paddingBottom: 40 },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20 },
  badge: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  slide: { paddingHorizontal: 24, justifyContent: "center" },
  bottom: { paddingHorizontal: 20, gap: 16 },
  dots: { flexDirection: "row", gap: 6, justifyContent: "center", alignItems: "center" },
  dot: { height: 8, borderRadius: 99 },
  cta: { borderRadius: 14, paddingVertical: 14, alignItems: "center" },
});
