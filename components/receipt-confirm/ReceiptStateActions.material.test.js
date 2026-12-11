/* eslint-env jest */
/* eslint-disable @typescript-eslint/no-var-requires -- Jest mock factories are hoisted. */
import React, { createRef } from "react";
import TestRenderer, { act } from "react-test-renderer";

import { Button } from "@/components/ui/Button";
import { ManualEntry } from "./ManualEntry";
import { OcrError } from "./OcrError";
import { UploadError } from "./UploadError";

jest.mock("expo-blur", () => ({ BlurView: "BlurView" }));
jest.mock("expo-glass-effect", () => ({
  GlassView: "GlassView",
  isGlassEffectAPIAvailable: () => true,
  isLiquidGlassAvailable: () => true,
}));
jest.mock("@/components/ui/useReduceTransparency", () => ({
  useReduceTransparency: () => false,
}));
// The ui index also loads sheets and toasts. These states use only these two.
jest.mock("@/components/ui", () => ({
  AmountInput: jest.requireActual("@/components/ui/AmountInput").AmountInput,
  Button: jest.requireActual("@/components/ui/Button").Button,
}));
jest.mock("react-native-reanimated", () => {
  const { View } = require("react-native");
  const enter = { duration: () => enter, easing: () => enter };
  return {
    __esModule: true,
    default: { View, createAnimatedComponent: (Component) => Component },
    Easing: { bezier: () => () => 0 },
    FadeIn: enter,
    interpolate: (_value, _input, output) => output[0],
    interpolateColor: (_value, _input, output) => output[0],
    useAnimatedStyle: (factory) => factory(),
    useReducedMotion: () => false,
    useSharedValue: (initialValue) => ({
      current: initialValue,
      get() {
        return this.current;
      },
      set(nextValue) {
        this.current = nextValue;
      },
    }),
    withSpring: (value) => value,
    withTiming: (value) => value,
  };
});

function render(element) {
  let tree;
  act(() => {
    tree = TestRenderer.create(element);
  });
  return tree;
}

function actionNamed(tree, label) {
  return tree.root
    .findAllByProps({ accessibilityRole: "button" })
    .find(
      (node) =>
        node.findAll((child) => child.props.children === label).length > 0,
    );
}

const manualEntry = (manualAmount) => (
  <ManualEntry
    inputRef={createRef()}
    manualAmount={manualAmount}
    setManualAmount={jest.fn()}
    handleManualSubmit={jest.fn()}
    handleSkip={jest.fn()}
  />
);

describe("receipt state actions on iOS Liquid Glass", () => {
  it("draws a primary action outside a receipt state on native glass", () => {
    // Guard: the mocks above make native glass available, so the
    // assertions below can only pass because the states avoid it.
    const tree = render(<Button>Try again</Button>);

    expect(tree.root.findAllByType("GlassView")).toHaveLength(1);
    expect(actionNamed(tree, "Try again").props.className).toContain(
      "bg-transparent",
    );
  });

  it.each([
    [
      "OCR error",
      "Enter total manually",
      <OcrError
        key="ocr"
        inputRef={createRef()}
        setScreenState={jest.fn()}
        handleRetake={jest.fn()}
        handleSkip={jest.fn()}
      />,
    ],
    [
      "upload error",
      "Try again",
      <UploadError
        key="upload"
        handleTryAgain={jest.fn()}
        handleSkip={jest.fn()}
      />,
    ],
    ["manual entry with a total", "Continue", manualEntry("45.67")],
    ["manual entry without a total", "Continue", manualEntry("")],
  ])(
    "draws the %s state's %s action on its solid fill, without native glass",
    (_state, label, element) => {
      // Each state mounts inside the receipt crossfade, which starts at
      // opacity 0. iOS 26 can leave glass created there blank until the app
      // is backgrounded, which would hide the action's white label.
      // Native compositing is verified on a simulator.
      const tree = render(element);
      const action = actionNamed(tree, label);

      expect(action).toBeDefined();
      expect(tree.root.findAllByType("GlassView")).toHaveLength(0);
      expect(action.props.className).toContain("bg-coral");
      expect(action.props.className).not.toContain("bg-transparent");
    },
  );
});
