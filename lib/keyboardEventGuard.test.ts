import {
  DeviceEventEmitter,
  Keyboard,
  type KeyboardEvent,
  type KeyboardEventName,
  type KeyboardMetrics,
} from "react-native";

import { installKeyboardEventGuard } from "./keyboardEventGuard";

// What React Native reports for an app-switcher snapshot taken while the app
// is in the background: there is no foreground window to convert the frame.
const EMPTY_FRAME: KeyboardMetrics = {
  screenX: 0,
  screenY: 0,
  width: 0,
  height: 0,
};
const KEYBOARD_FRAME: KeyboardMetrics = {
  screenX: 0,
  screenY: 518,
  width: 402,
  height: 356,
};

function keyboardEvent(endCoordinates: KeyboardMetrics): KeyboardEvent {
  return {
    duration: 0,
    easing: "keyboard",
    endCoordinates,
    startCoordinates: endCoordinates,
    isEventFromThisApp: true,
  };
}

describe("keyboard event guard", () => {
  let appState = "active";
  let uninstall: () => void;

  beforeEach(() => {
    appState = "active";
    uninstall = installKeyboardEventGuard({
      keyboard: Keyboard,
      getAppState: () => appState,
      platform: "ios",
    });
  });

  afterEach(() => uninstall());

  function listen(eventName: KeyboardEventName) {
    const listener = jest.fn();
    const subscription = Keyboard.addListener(eventName, listener);
    return { listener, subscription };
  }

  it.each([
    "keyboardWillShow",
    "keyboardDidShow",
    "keyboardWillChangeFrame",
    "keyboardDidChangeFrame",
  ] as const)(
    "ignores the empty %s frames iOS sends while the app is in the background",
    (eventName) => {
      const { listener, subscription } = listen(eventName);
      appState = "background";

      DeviceEventEmitter.emit(eventName, keyboardEvent(EMPTY_FRAME));

      expect(listener).not.toHaveBeenCalled();
      subscription.remove();
    },
  );

  it("delivers the real keyboard frame that arrives just before the app is active again", () => {
    const { listener, subscription } = listen("keyboardWillShow");
    appState = "background";
    const event = keyboardEvent(KEYBOARD_FRAME);

    DeviceEventEmitter.emit("keyboardWillShow", event);

    expect(listener).toHaveBeenCalledWith(event);
    subscription.remove();
  });

  it("leaves keyboard events unchanged while the app is in the foreground", () => {
    const { listener, subscription } = listen("keyboardWillShow");
    const event = keyboardEvent(EMPTY_FRAME);

    DeviceEventEmitter.emit("keyboardWillShow", event);

    expect(listener).toHaveBeenCalledWith(event);
    subscription.remove();
  });

  it("always delivers the keyboard closing", () => {
    const { listener, subscription } = listen("keyboardWillHide");
    appState = "background";
    const event = keyboardEvent(EMPTY_FRAME);

    DeviceEventEmitter.emit("keyboardWillHide", event);

    expect(listener).toHaveBeenCalledWith(event);
    subscription.remove();
  });

  it("stops delivering events once a subscription is removed", () => {
    const { listener, subscription } = listen("keyboardDidShow");

    subscription.remove();
    DeviceEventEmitter.emit("keyboardDidShow", keyboardEvent(KEYBOARD_FRAME));

    expect(listener).not.toHaveBeenCalled();
  });

  it("does not wrap the keyboard again when the root layout reloads", () => {
    const guardedAddListener = Keyboard.addListener;

    const reinstall = installKeyboardEventGuard({
      keyboard: Keyboard,
      getAppState: () => appState,
      platform: "ios",
    });

    expect(Keyboard.addListener).toBe(guardedAddListener);
    reinstall();
    expect(Keyboard.addListener).toBe(guardedAddListener);
  });

  it("leaves Android keyboard events unchanged", () => {
    uninstall();
    const addListener = Keyboard.addListener;

    uninstall = installKeyboardEventGuard({
      keyboard: Keyboard,
      getAppState: () => "background",
      platform: "android",
    });

    expect(Keyboard.addListener).toBe(addListener);
  });
});
