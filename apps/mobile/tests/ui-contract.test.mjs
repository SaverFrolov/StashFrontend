import { readFileSync } from "node:fs";
const R = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.error("FAIL", m); } else console.log("ok", m); };
const settings = R("app/(tabs)/settings.tsx");
ok(!/Системная|Светлая|Тёмная/.test(settings), "settings: no theme variants");
ok(/SegmentedControl/.test(settings), "settings: SegmentedControl");
const inbox = R("app/(tabs)/index.tsx");
const composer = R("src/components/Composer.tsx");
ok(/placeholder=\{undefined\}/.test(composer), "composer: no placeholder");
ok(/accessibilityLabel/.test(composer), "composer: a11y label");
ok(/FIELD_MIN_HEIGHT = 52/.test(composer), "composer: 52");
const layout = R("app/(tabs)/_layout.tsx");
ok(/adjustsFontSizeToFit/.test(layout) && /maxFontSizeMultiplier/.test(layout), "tabbar: label fitting");
ok(!/tabs\.\w+(?![\w"])/.test(layout.replace(/t\("tabs\.ask"[^)]*\)/g, "")), "tabbar: no raw keys");
for (const f of ["src/components/Composer.tsx","src/components/Button.tsx","src/components/SegmentedControl.tsx","src/components/FilterChips.tsx","app/(tabs)/_layout.tsx","app/(tabs)/ask.tsx"]) {
  const s = R(f);
  ok(!/className=|Dimensions\.|useWindowDimensions|PixelRatio|\d+%/.test(s), "no banned sizing: " + f);
}
process.exit(fail ? 1 : 0);
const btn = R("src/components/Button.tsx");
ok(/minHeight: sz\.minH/.test(btn) && /minH: 48/.test(btn), "Button: minHeight 48");
ok(/paddingHorizontal: 16/.test(btn), "Button: paddingHorizontal 16");
ok(/justifyContent: "center"/.test(btn) && /alignItems: "center"/.test(btn), "Button: centered");
ok(!/className=/.test(btn), "Button: no className");
ok(/fontSize: sz\.font/.test(btn) && /font: 16/.test(btn), "Button: fixed fontSize 16");
