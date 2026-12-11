import {
  AppState,
  Keyboard,
  Platform,
  type KeyboardEvent,
  type KeyboardEventListener,
  type KeyboardEventName,
} from "react-native";

const FRAME_EVENTS: ReadonlySet<KeyboardEventName> = new Set([
  "keyboardWillShow",
  "keyboardDidShow",
  "keyboardWillChangeFrame",
  "keyboardDidChangeFrame",
]);

const GUARD_INSTALLED = Symbol.for("ourpantry.keyboardEventGuard");

type GuardableKeyboard = Pick<typeof Keyboard, "addListener"> & {
  [GUARD_INSTALLED]?: true;
};

/**
 * iOS keeps posting keyboard notifications while the app is in the
 * background, for its app-switcher snapshot. With no foreground window,
 * React Native converts their frames to an empty rectangle, which keyboard
 * layouts (bottom sheets, KeyboardAvoidingView) read as a keyboard covering
 * the whole screen.
 */
function isBackgroundEmptyFrame(
  eventName: KeyboardEventName,
  event: KeyboardEvent | undefined,
  appState: string | null | undefined,
) {
  if (appState === "active" || !FRAME_EVENTS.has(eventName)) return false;
  const frame = event?.endCoordinates;
  return frame != null && frame.width === 0 && frame.height === 0;
}

/**
 * Stops those background frames reaching keyboard listeners, so a raised
 * sheet or form is where the user left it when they come back to the app.
 * Install once at startup, before any keyboard-aware component mounts.
 * Returns a function that removes the guard.
 */
export function installKeyboardEventGuard({
  keyboard = Keyboard,
  getAppState = () => AppState.currentState,
  platform = Platform.OS,
}: {
  keyboard?: GuardableKeyboard;
  getAppState?: () => string | null | undefined;
  platform?: string;
} = {}): () => void {
  if (platform !== "ios" || keyboard[GUARD_INSTALLED]) return () => {};

  const addListener = keyboard.addListener;
  keyboard.addListener = (
    eventName: KeyboardEventName,
    listener: KeyboardEventListener,
  ) =>
    addListener.call(keyboard, eventName, (event: KeyboardEvent) => {
      if (isBackgroundEmptyFrame(eventName, event, getAppState())) return;
      listener(event);
    });
  keyboard[GUARD_INSTALLED] = true;

  return () => {
    keyboard.addListener = addListener;
    delete keyboard[GUARD_INSTALLED];
  };
}
