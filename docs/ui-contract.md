# UI contract (mobile, immutable)
- Settings: no theme variants rendered; language & AI provider use SegmentedControl.
- Inbox filters use FilterChips (each a bordered Pressable).
- Composer TextInput: placeholder undefined, accessibilityLabel present; composerHeight(empty)=52.
- Tab bar: no raw `tabs.` keys; labels numberOfLines=1 + adjustsFontSizeToFit + maxFontSizeMultiplier.
- Critical files: no className / Dimensions / useWindowDimensions / PixelRatio / percent sizes.
- All button-like actions use Button (primary/secondary/destructive/ghost).
