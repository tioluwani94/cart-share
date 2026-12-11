import { useEffect, type RefObject } from "react";
import { Keyboard, TextInput, type HostInstance } from "react-native";

/** Space kept between a focused field and the keyboard or a header. */
export const KEYBOARD_REVEAL_GAP = 24;

export interface KeyboardRevealLayout {
  /** Visible height of the scroll view, which ends where the keyboard starts. */
  viewportHeight: number;
  contentHeight: number;
  /** The focused field, in content coordinates. */
  fieldTop: number;
  fieldHeight: number;
  /** Height of a header floating over the top of the scroll view. */
  topInset?: number;
  gap?: number;
}

/**
 * The content offset that shows the focused field, then as much of the
 * content after it as fits above the keyboard. Forms end with their save or
 * continue buttons, so those clear the keyboard and its Done bar too. The
 * field itself always stays in view.
 */
export function getKeyboardRevealOffset({
  viewportHeight,
  contentHeight,
  fieldTop,
  fieldHeight,
  topInset = 0,
  gap = KEYBOARD_REVEAL_GAP,
}: KeyboardRevealLayout): number {
  const maxOffset = Math.max(0, contentHeight - viewportHeight);
  const showFieldEnd = fieldTop + fieldHeight + gap - viewportHeight;
  const keepFieldStart = fieldTop - topInset - gap;
  const offset = Math.max(showFieldEnd, Math.min(maxOffset, keepFieldStart));

  return Math.min(maxOffset, Math.max(0, offset));
}

type RevealScrollView = Pick<HostInstance, "measure"> & {
  getInnerViewRef: () => HostInstance | null;
  scrollTo: (options: { x?: number; y?: number; animated?: boolean }) => void;
};

// React Native's ScrollView ref (which Gorhom's sheet scroll views forward)
// is the native scroll view with these methods attached; not all of them
// are in the published types.
function isRevealScrollView(value: unknown): value is RevealScrollView {
  const candidate = value as Partial<RevealScrollView> | null;
  return (
    typeof candidate?.measure === "function" &&
    typeof candidate.getInnerViewRef === "function" &&
    typeof candidate.scrollTo === "function"
  );
}

function measureHeight(node: Pick<HostInstance, "measure">) {
  return new Promise<number>((resolve) => {
    node.measure((_x, _y, _width, height) => resolve(height));
  });
}

function measureWithin(node: HostInstance, ancestor: HostInstance) {
  return new Promise<{ top: number; height: number } | null>((resolve) => {
    node.measureLayout(
      ancestor,
      (_left, top, _width, height) => resolve({ top, height }),
      () => resolve(null),
    );
  });
}

/**
 * Scrolls a scroll view whose visible area ends at the keyboard so the
 * focused field, and what follows it, sits above the keyboard. Does nothing
 * when the focused field is not inside this scroll view.
 */
export async function revealFocusedInput(
  scrollView: unknown,
  {
    topInset = 0,
    gap = KEYBOARD_REVEAL_GAP,
  }: { topInset?: number; gap?: number } = {},
): Promise<void> {
  if (!isRevealScrollView(scrollView)) return;
  const field = TextInput.State.currentlyFocusedInput?.();
  const content = scrollView.getInnerViewRef();
  if (!field || !content) return;

  const [viewportHeight, contentHeight, fieldLayout] = await Promise.all([
    measureHeight(scrollView),
    measureHeight(content),
    measureWithin(field, content),
  ]);
  if (!fieldLayout || viewportHeight <= 0) return;

  scrollView.scrollTo({
    x: 0,
    y: getKeyboardRevealOffset({
      viewportHeight,
      contentHeight,
      fieldTop: fieldLayout.top,
      fieldHeight: fieldLayout.height,
      topInset,
      gap,
    }),
    animated: true,
  });
}

/**
 * For a screen whose scroll view sits in a KeyboardAvoidingView: once the
 * keyboard opens, brings the focused field and the actions after it into
 * view. `topInset` is the height of a header floating over the content.
 */
export function useKeyboardReveal(
  scrollViewRef: RefObject<unknown>,
  { topInset = 0 }: { topInset?: number } = {},
) {
  useEffect(() => {
    const subscription = Keyboard.addListener("keyboardDidShow", () => {
      void revealFocusedInput(scrollViewRef.current, { topInset });
    });
    return () => subscription.remove();
  }, [scrollViewRef, topInset]);
}
