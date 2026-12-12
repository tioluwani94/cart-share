import { Stack } from "expo-router";
import { useMemo } from "react";

export type ScreenStatusBarStyle = "light" | "dark";

/**
 * Sets the status bar style of the stack screen it is rendered in, for a
 * screen whose style depends on its state. A route with one fixed style sets
 * `statusBarStyle` in its layout's screen options instead.
 *
 * The app uses view-controller-based status bar appearance: iOS shows the
 * style of the top react-native-screens screen. Apps built with the iOS 27 SDK
 * ignore UIApplication's status bar setters, which React Native's StatusBar
 * and expo-status-bar call, so don't use those.
 *
 * Only stack screens have a status bar style. In a tab screen this does
 * nothing: the tab navigator's own stack screen decides.
 */
export function ScreenStatusBar({ style }: { style: ScreenStatusBarStyle }) {
  // Expo Router calls setOptions whenever the options object changes.
  const options = useMemo(() => ({ statusBarStyle: style }), [style]);
  return <Stack.Screen options={options} />;
}
