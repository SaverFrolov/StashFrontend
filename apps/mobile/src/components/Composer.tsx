import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { Mic, Paperclip, Send } from "lucide-react-native";
import { fonts, useTheme } from "../theme/ThemeProvider";
import { getApiClient } from "../api";
export const FIELD_MIN_HEIGHT = 52, ICON_SLOT = 44, SIDE_PADDING = 12, LINE_HEIGHT = 22, MAX_LINES = 4;
const PAD_V = (FIELD_MIN_HEIGHT - LINE_HEIGHT) / 2;
export function composerHeight(text: string, contentHeight: number): number {
  if (!text) return FIELD_MIN_HEIGHT;
  const lines = Math.min(MAX_LINES, Math.max(1, Math.round((contentHeight - 2 * PAD_V) / LINE_HEIGHT)));
  return Math.max(FIELD_MIN_HEIGHT, lines * LINE_HEIGHT + 2 * PAD_V);
}
export function Composer({ onSend, onAttach, onVoice, busy }: { onSend?: (t: string) => void; onAttach?: () => void; onVoice?: () => void; busy?: boolean }) {
  const { t } = useTranslation();
  const { tokens } = useTheme();
  const api = getApiClient() as any;
  const qc = useQueryClient();
  const [text, setText] = useState("");
  const [ch, setCh] = useState(0);
  const h = composerHeight(text, ch);
  const submit = async (v: string) => {
    if (onSend) return onSend(v);
    const isUrl = /^https?:\/\//i.test(v);
    try {
      if (isUrl && api.captureLink) await api.captureLink(v);
      else if (api.createNote) await api.createNote(v);
      else if (api.capture) await api.capture({ text: v });
      else if (api.addText) await api.addText(v);
      await qc.invalidateQueries();
    } catch { /* toast handled by caller screens */ }
  };
  const send = () => { const v = text.trim(); if (v && !busy) { void submit(v); setText(""); setCh(0); } };
  return (
    <View style={[st.row, { paddingHorizontal: SIDE_PADDING, backgroundColor: tokens.surface, borderColor: tokens.glassBorder }]}>
      <Pressable accessibilityLabel={t("composer.attach", { defaultValue: "Прикрепить файл" })} onPress={onAttach} style={st.slot}><Paperclip size={20} color={tokens.textTertiary} /></Pressable>
      <TextInput
        accessibilityLabel={t("composer.placeholder", { defaultValue: "Вставьте ссылку, напишите заметку" })} placeholder={undefined}
        value={text} onChangeText={setText} onContentSizeChange={(e) => setCh(e.nativeEvent.contentSize.height)}
        multiline maxLength={2000} style={[st.field, { height: h, color: tokens.text, fontFamily: fonts.regular }]}
      />
      <Pressable accessibilityLabel={t("composer.send", { defaultValue: "Отправить" })} onPress={text.trim() ? send : onVoice} style={st.slot}>
        {text.trim() ? <Send size={20} color={tokens.accent} /> : <Mic size={20} color={tokens.textTertiary} />}
      </Pressable>
    </View>
  );
}
const st = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-end", borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 8 },
  slot: { width: ICON_SLOT, height: FIELD_MIN_HEIGHT, alignItems: "center", justifyContent: "center" },
  field: { flex: 1, fontSize: 16, lineHeight: LINE_HEIGHT, includeFontPadding: false, textAlignVertical: "center", paddingVertical: PAD_V },
});
