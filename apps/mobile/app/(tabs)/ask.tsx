import { useMemo, useState } from "react";
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FileText, Sparkles } from "lucide-react-native";
import { fonts, useTheme } from "../../src/theme/ThemeProvider";
import { getApiClient } from "../../src/api";

type AskSource = { n: number; itemId: string; title: string; type: string; snippet: string };
type AskResult = { answer: string; sources: AskSource[] };

const STR = {
  ru: { title: "Спроси архив", ph: "Своими словами: что я сохранял про…", ask: "Собрать ответ",
        thinking: "Ищу по смыслу и собираю ответ…", sources: "Источники",
        err: "Не получилось собрать ответ", retry: "Повторить",
        examples: ["Что я сохранял про Personal Inbox?", "Какие идеи из видео про ИИ?", "Что у меня есть по фронтенду?"] },
  en: { title: "Ask archive", ph: "In your own words: what did I save about…", ask: "Compose answer",
        thinking: "Searching by meaning…", sources: "Sources",
        err: "Could not compose an answer", retry: "Retry",
        examples: ["What did I save about Personal Inbox?", "Ideas from AI videos?", "What do I have on frontend?"] },
};

export default function AskTab() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const dark = theme === "dark";
  const C = useMemo(() => palette(dark), [dark]);
  const s = useMemo(() => makeStyles(C), [C]);
  const t = STR.ru;
  const api = getApiClient() as unknown as { ask(q: string): Promise<AskResult> };

  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [res, setRes] = useState<AskResult | null>(null);

  const run = async (question: string) => {
    const query = question.trim();
    if (!query || busy) return;
    setBusy(true); setErr(null);
    try { setRes(await api.ask(query)); }
    catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  };

  const parts = useMemo(() => {
    if (!res?.answer) return [] as Array<{ cite?: number; text?: string; i: number }>;
    return res.answer.split(/(\[\d+\])/g).map((seg: string, i: number) => {
      const m = seg.match(/^\[(\d+)\]$/);
      return m ? { cite: Number(m[1]), i } : { text: seg, i };
    });
  }, [res]);

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <Sparkles size={18} color={C.accent} />
        <Text style={s.title}>{t.title}</Text>
      </View>

      <ScrollView style={s.scroll} contentContainerStyle={{ padding: 16, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        {!res && !busy && !err && (
          <View style={{ gap: 8 }}>
            {t.examples.map((ex) => (
              <Pressable key={ex} style={s.chip} onPress={() => { setQ(ex); void run(ex); }}>
                <Text style={s.chipText}>{ex}</Text>
              </Pressable>
            ))}
          </View>
        )}

        {busy && (
          <View style={s.loading}>
            <ActivityIndicator color={C.accent} />
            <Text style={s.sub}>{t.thinking}</Text>
          </View>
        )}

        {err && (
          <View style={s.errBox}>
            <Text style={s.errText}>{t.err}: {err}</Text>
            <Pressable style={s.retry} onPress={() => void run(q)}>
              <Text style={s.retryText}>{t.retry}</Text>
            </Pressable>
          </View>
        )}

        {res && !busy && (
          <View style={{ gap: 16 }}>
            <Text style={s.answer}>
              {parts.map((p) =>
                p.cite != null ? (
                  <Text key={p.i} style={s.cite} onPress={() => {
                    const src = res.sources.find((x) => x.n === p.cite);
                    if (src) router.push(`/items/${src.itemId}`);
                  }}> [{p.cite}]</Text>
                ) : (
                  <Text key={p.i}>{p.text}</Text>
                ),
              )}
            </Text>
            {res.sources.length > 0 && (
              <View style={{ gap: 8 }}>
                <Text style={s.srcHead}>{t.sources}</Text>
                {res.sources.map((src) => (
                  <Pressable key={src.n} style={s.src} onPress={() => router.push(`/items/${src.itemId}`)}>
                    <Text style={s.srcN}>{src.n}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={s.srcTitle} numberOfLines={1}>{src.title}</Text>
                      <Text style={s.srcSnip} numberOfLines={2}>{src.snippet}</Text>
                    </View>
                    <FileText size={16} color={C.sub} />
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      <View style={[s.composer, { paddingBottom: insets.bottom + 10 }]}>
        <TextInput
          style={s.input} value={q} onChangeText={setQ} placeholder={t.ph}
          placeholderTextColor={C.sub} multiline maxLength={500}
        />
        <Pressable style={[s.send, (!q.trim() || busy) && { opacity: 0.4 }]} disabled={!q.trim() || busy} onPress={() => void run(q)}>
          <Text style={s.sendText}>{t.ask}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function palette(dark: boolean) {
  return {
    bg: dark ? "#0B1512" : "#F2F7F4",
    surface: dark ? "#10201B" : "#FFFFFF",
    text: dark ? "#EAF7F1" : "#10201B",
    sub: dark ? "#93B3A8" : "#5B7166",
    accent: dark ? "#2DD4BF" : "#0E7C66",
    onAccent: dark ? "#04140F" : "#FFFFFF",
    border: dark ? "rgba(45,212,191,.25)" : "rgba(14,124,102,.25)",
    danger: "#FF8FA0",
  };
}
type Pal = ReturnType<typeof palette>;

function makeStyles(C: Pal) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: C.bg },
    header: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: C.border, backgroundColor: C.surface },
    title: { color: C.text, fontSize: 17, fontFamily: fonts.semibold },
    scroll: { flex: 1 },
    sub: { color: C.sub, fontSize: 13, fontFamily: fonts.regular },
    chip: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 14, padding: 12 },
    chipText: { color: C.text, fontSize: 14, fontFamily: fonts.regular },
    loading: { flexDirection: "row", gap: 10, alignItems: "center", padding: 16 },
    errBox: { backgroundColor: C.surface, borderWidth: 1, borderColor: "rgba(255,93,115,.4)", borderRadius: 14, padding: 14, gap: 10 },
    errText: { color: C.danger, fontSize: 13, fontFamily: fonts.regular },
    retry: { alignSelf: "flex-start", backgroundColor: C.accent, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
    retryText: { color: C.onAccent, fontFamily: fonts.semibold },
    answer: { color: C.text, fontSize: 15, lineHeight: 24, fontFamily: fonts.regular },
    cite: { color: C.accent, fontFamily: fonts.semibold },
    srcHead: { color: C.sub, fontSize: 11, letterSpacing: 1.4, textTransform: "uppercase", fontFamily: fonts.medium },
    src: { flexDirection: "row", gap: 10, alignItems: "center", backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 12, padding: 12 },
    srcN: { color: C.accent, fontFamily: fonts.semibold, width: 20 },
    srcTitle: { color: C.text, fontSize: 14, fontFamily: fonts.medium },
    srcSnip: { color: C.sub, fontSize: 12, marginTop: 2, fontFamily: fonts.regular },
    composer: { flexDirection: "row", gap: 8, alignItems: "flex-end", paddingHorizontal: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.surface },
    input: { flex: 1, color: C.text, backgroundColor: C.bg, borderWidth: 1, borderColor: C.border, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15, maxHeight: 120, fontFamily: fonts.regular },
    send: { backgroundColor: C.accent, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12 },
    sendText: { color: C.onAccent, fontFamily: fonts.semibold, textAlign: "center" },
  });
}
