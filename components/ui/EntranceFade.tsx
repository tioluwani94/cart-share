import {
  createContext,
  useContext,
  type ComponentProps,
  type ReactNode,
} from "react";
import Animated from "react-native-reanimated";

/**
 * True inside content that is fading in as it mounts.
 *
 * Such content starts at opacity 0. iOS 26 can leave a native glass layer
 * created there blank until the app is backgrounded: expo-glass-effect
 * applies its effect once, on first layout, and nothing redraws it once the
 * fade ends. Buttons read this and keep their opaque fill.
 */
const EntranceFadeContext = createContext(false);

export function useIsInEntranceFade() {
  return useContext(EntranceFadeContext);
}

interface EntranceFadeProps {
  /** A Reanimated entering animation that starts at opacity 0, such as FadeIn. */
  entering: ComponentProps<typeof Animated.View>["entering"];
  className?: string;
  children: ReactNode;
}

/**
 * Content that fades in as it mounts. Use it instead of an `Animated.View`
 * with an opacity `entering` animation, so actions inside stay visible.
 */
export function EntranceFade({
  entering,
  className,
  children,
}: EntranceFadeProps) {
  return (
    <Animated.View entering={entering} className={className}>
      <EntranceFadeContext.Provider value>{children}</EntranceFadeContext.Provider>
    </Animated.View>
  );
}
