import React from "react";
import TestRenderer, { act } from "react-test-renderer";
import { StyleSheet, Text } from "react-native";

import { Button } from "./Button";

jest.mock("expo-blur", () => {
  const { View } = require("react-native");
  return { BlurView: View };
});

jest.mock("expo-glass-effect", () => ({
  GlassView: "GlassView",
  isGlassEffectAPIAvailable: jest.fn(() => false),
  isLiquidGlassAvailable: jest.fn(() => false),
}));

jest.mock("react-native-reanimated", () => {
  const { View } = require("react-native");

  return {
    __esModule: true,
    default: {
      View,
      createAnimatedComponent: (Component) => Component,
    },
    Easing: { bezier: () => jest.fn() },
    useAnimatedStyle: (factory) => factory(),
    useReducedMotion: () => true,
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

jest.mock("./GlassSurfaceContext", () => ({
  useIsOnGlassSurface: () => false,
}));

jest.mock("./useReduceTransparency", () => ({
  useReduceTransparency: () => false,
}));

describe("Button", () => {
  it("uses the welcome CTA font for standard text labels", () => {
    let renderer;

    act(() => {
      renderer = TestRenderer.create(<Button>Continue</Button>);
    });

    const label = renderer.root
      .findAllByType(Text)
      .find((node) => node.props.children === "Continue");

    expect(label).toBeDefined();
    expect(StyleSheet.flatten(label.props.style)).toEqual(
      expect.objectContaining({ fontFamily: "Nunito_800ExtraBold" }),
    );
  });
});

describe("Button on iOS Liquid Glass", () => {
  const glassEffect = jest.requireMock("expo-glass-effect");

  beforeEach(() => {
    glassEffect.isLiquidGlassAvailable.mockReturnValue(true);
    glassEffect.isGlassEffectAPIAvailable.mockReturnValue(true);
  });

  afterEach(() => {
    glassEffect.isLiquidGlassAvailable.mockReturnValue(false);
    glassEffect.isGlassEffectAPIAvailable.mockReturnValue(false);
  });

  const renderButton = (props = {}) => {
    let renderer;
    act(() => {
      renderer = TestRenderer.create(<Button {...props}>Continue</Button>);
    });
    return renderer;
  };

  const buttonOf = (renderer) =>
    renderer.root.findAllByProps({ accessibilityRole: "button" })[0];

  it("draws an available primary action on tinted native glass", () => {
    const renderer = renderButton();

    const glass = renderer.root.findAllByType("GlassView");
    expect(glass).toHaveLength(1);
    expect(glass[0].props.tintColor).toBe("rgba(174, 50, 50, 0.86)");
    expect(buttonOf(renderer).props.className).toContain("bg-transparent");
  });

  it.each([
    ["disabled", { disabled: true }],
    ["loading", { loading: true }],
  ])(
    "draws a %s action with its solid material instead of native glass",
    (_state, props) => {
      // iOS 26 can leave a glass layer blank when it is created inside an
      // entering fade, such as Enter total's Continue on a cold open, until
      // the app is backgrounded. A non-interactive action must stay visible
      // without that layer. Native compositing is verified on a simulator.
      const renderer = renderButton(props);

      expect(renderer.root.findAllByType("GlassView")).toHaveLength(0);
      expect(buttonOf(renderer).props.className).toContain("bg-coral");
      expect(buttonOf(renderer).props.accessibilityState).toEqual({
        disabled: true,
      });
    },
  );

  it("moves onto native glass when a disabled action becomes available", () => {
    const renderer = renderButton({ disabled: true });

    act(() => {
      renderer.update(<Button>Continue</Button>);
    });

    expect(renderer.root.findAllByType("GlassView")).toHaveLength(1);
    expect(buttonOf(renderer).props.className).toContain("bg-transparent");
    expect(buttonOf(renderer).props.accessibilityState).toEqual({
      disabled: false,
    });
  });
});
