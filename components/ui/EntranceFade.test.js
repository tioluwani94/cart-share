/* eslint-env jest */
/* eslint-disable @typescript-eslint/no-var-requires -- Jest mock factories are hoisted. */
import React from "react";
import TestRenderer, { act } from "react-test-renderer";
import { Text, View } from "react-native";

import { Button } from "./Button";
import { EntranceFade } from "./EntranceFade";

jest.mock("expo-blur", () => ({ BlurView: "BlurView" }));
jest.mock("expo-glass-effect", () => ({
  GlassView: "GlassView",
  isGlassEffectAPIAvailable: () => true,
  isLiquidGlassAvailable: () => true,
}));
jest.mock("./useReduceTransparency", () => ({
  useReduceTransparency: () => false,
}));
jest.mock("react-native-reanimated", () => {
  const { View } = require("react-native");
  return {
    __esModule: true,
    default: { View, createAnimatedComponent: (Component) => Component },
    Easing: { bezier: () => () => 0 },
    useAnimatedStyle: (factory) => factory(),
    useReducedMotion: () => false,
    useSharedValue: (value) => ({ get: () => value, set: jest.fn() }),
    withSpring: (value) => value,
    withTiming: (value) => value,
  };
});

// Stands in for a Reanimated entering animation such as FadeIn.duration(180).
const FADE = { description: "180 ms opacity entrance" };

function render(element) {
  let tree;
  act(() => {
    tree = TestRenderer.create(element);
  });
  return tree;
}

const actionOf = (tree) =>
  tree.root.findAllByProps({ accessibilityRole: "button" })[0];

describe("EntranceFade", () => {
  it("runs its entrance on the container that holds the content", () => {
    const tree = render(
      <EntranceFade entering={FADE} className="w-full items-center">
        <Text>Receipt upload failed</Text>
      </EntranceFade>,
    );

    // The animated view inside EntranceFade, not EntranceFade's own props.
    const container = tree.root.findAll(
      (node) => node.type !== EntranceFade && node.props.entering === FADE,
    )[0];
    expect(container).toBeDefined();
    expect(container.props.className).toBe("w-full items-center");
    expect(
      container.findAll((node) => node.props.children === "Receipt upload failed"),
    ).not.toHaveLength(0);
  });

  it("keeps a Button inside the entrance on its solid fill, without native glass", () => {
    const tree = render(
      <EntranceFade entering={FADE}>
        <View>
          <Button>Try again</Button>
        </View>
      </EntranceFade>,
    );

    expect(tree.root.findAllByType("GlassView")).toHaveLength(0);
    expect(actionOf(tree).props.className).toContain("bg-coral");
  });

  it("leaves a Button outside any entrance on native glass", () => {
    const tree = render(<Button>Try again</Button>);

    expect(tree.root.findAllByType("GlassView")).toHaveLength(1);
    expect(actionOf(tree).props.className).toContain("bg-transparent");
  });
});
