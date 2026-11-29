import { readFileSync, existsSync } from "node:fs";
const R = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.error("FAIL", m); } else console.log("ok", m); };
const btn = R("src/components/Button.tsx");
ok(/minH: 48/.test(btn), "Button: minHeight 48");
ok(/paddingHorizontal: 16/.test(btn), "Button: paddingHorizontal 16");
ok(/justifyContent: "center"/.test(btn) && /alignItems: "center"/.test(btn), "Button: centered");
ok(!/className=/.test(btn), "Button: no className");
ok(/font: 16/.test(btn), "Button: fixed fontSize 16");
const comp = R("src/components/Composer.tsx");
ok(/placeholder=\{undefined\}/.test(comp), "composer: no placeholder");
ok(/accessibilityLabel/.test(comp), "composer: a11y label");
ok(/FIELD_MIN_HEIGHT = 52/.test(comp), "composer: 52");
const set = R("app/(tabs)/settings.tsx");
ok(!/Системная|Светлая|Тёмная/.test(set), "settings: no theme variants");
const lay = R("app/(tabs)/_layout.tsx");
ok(!/tabs\.\w+(?![\w"])/.test(lay.replace(/t\("tabs\.ask"[^)]*\)/g, "")), "tabbar: no raw keys");
for (const f of ["src/components/Composer.tsx", "src/components/Button.tsx", "src/components/SegmentedFilter.tsx", "src/components/FilterBar.tsx", "app/(tabs)/ask.tsx"]) {
  if (!existsSync(new URL("../" + f, import.meta.url))) continue;
  ok(!/className=|Dimensions\.|useWindowDimensions|PixelRatio|\d+%/.test(R(f)), "no banned sizing: " + f);
}
process.exit(fail ? 1 : 0);
ok(/BUTTON_MIN_HEIGHT_MD = 48/.test(btn) && /BUTTON_MIN_HEIGHT_SM = 44/.test(btn), "Button: min-height constants 48/44");
ok(/minHeight: sz\.minH/.test(btn), "Button: minHeight on sizing layer");
ok(!/maxHeight/.test(btn), "Button: no maxHeight");
ok(/paddingVertical: BUTTON_PADDING_V/.test(btn) && /BUTTON_PADDING_V = 12/.test(btn), "Button: paddingVertical 12");
