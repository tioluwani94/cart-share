/**
 * Loads the parts of React Native that a screen's first render would
 * otherwise load inside the test file's first test.
 *
 * react-native exports its components and APIs through lazy getters, so
 * ScrollView, TextInput, KeyboardAvoidingView, the Animated modules behind
 * them and React Native's renderer (loaded by the first findNodeHandle call,
 * which Expo's native views make when they mount) are first required during
 * a render. On a cold Jest cache, as in a fresh checkout or worktree, that
 * render compiles about 80 files, which under parallel load ran past Jest's
 * 5 s test timeout.
 *
 * This hook runs once per test file, after the file's own jest.mock calls,
 * and only where the file has already loaded react-native: tests that never
 * use it or mock it wholesale are left as they are. The loading is
 * synchronous, so Jest can't cut the hook short however long it takes.
 */

// What the app imports from react-native. jest.setup.test.ts fails when the
// app's imports and this list drift apart.
export const APP_REACT_NATIVE_EXPORTS = [
  "AccessibilityInfo",
  "ActivityIndicator",
  "Alert",
  "AppState",
  "Dimensions",
  "Image",
  "InputAccessoryView",
  "Keyboard",
  "KeyboardAvoidingView",
  "Linking",
  "Platform",
  "Pressable",
  "ScrollView",
  "Share",
  "StyleSheet",
  "Switch",
  "Text",
  "TextInput",
  "View",
  "findNodeHandle",
  "useWindowDimensions",
] as const satisfies readonly (keyof typeof import("react-native"))[];

beforeAll(() => {
  if (!(require.resolve("react-native") in require.cache)) return;
  const reactNative =
    jest.requireActual<typeof import("react-native")>("react-native");
  // Reading an export runs its getter, which requires the module.
  for (const name of APP_REACT_NATIVE_EXPORTS) Reflect.get(reactNative, name);
  // The renderer loads on the first findNodeHandle call, not when it's read.
  reactNative.findNodeHandle(null);
});
