import { StyleSheet, View } from "react-native";
import { radii } from "@inbox/ui-core";
import { useTheme } from "../theme/ThemeProvider";

/**
 * На Android expo-blur без рабочего backdrop рисует молочный полупрозрачный
 * слой поверх контента — именно он «вымывал» все вкладки. Поэтому поверхность
 * сплошная, с фирменной кромкой; стекло остаётся только там, где blur надёжен.
 */
export function GlassSurface(props: any) {
  const { tokens } = useTheme();
  const { style, children, ...rest } = props;
  return (
    <View
      {...rest}
      style={[
        {
          backgroundColor: tokens.surface,
          borderColor: tokens.glassBorder,
          borderWidth: StyleSheet.hairlineWidth,
          borderRadius: radii.card,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
