import React from "react";
import TestRenderer, { act } from "react-test-renderer";

import { ReceiptImageViewer } from "./ReceiptImageViewer";

const mockPresent = jest.fn();
const mockDismiss = jest.fn();

jest.mock("@/components/ui", () => {
  const React = require("react");
  const { View } = require("react-native");

  return {
    GlassBottomSheet: React.forwardRef(
      ({ children, onDismiss, surfaceVariant }, ref) => {
        React.useImperativeHandle(ref, () => ({
          present: mockPresent,
          dismiss: mockDismiss,
        }));
        return (
          <View
            testID="receipt-viewer-sheet"
            onDismiss={onDismiss}
            surfaceVariant={surfaceVariant}
          >
            {children}
          </View>
        );
      },
    ),
    GlassBottomSheetView: View,
  };
});

jest.mock("react-native-reanimated", () => {
  const { View } = require("react-native");
  return {
    __esModule: true,
    default: { View },
    ReduceMotion: { System: "system" },
    useAnimatedStyle: (factory) => factory(),
    useReducedMotion: () => false,
    useSharedValue: (value) => ({
      current: value,
      get() {
        return this.current;
      },
      set(nextValue) {
        this.current = nextValue;
      },
    }),
    withSpring: (value) => value,
  };
});

jest.mock("expo-haptics", () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: "light" },
}));

jest.mock("lucide-react-native", () => {
  const React = require("react");
  const { View } = require("react-native");
  // Named so a test can tell the receipt icons apart.
  const icon = (name) => () => <View testID={`icon-${name}`} />;
  return {
    X: icon("X"),
    ZoomIn: icon("ZoomIn"),
    ZoomOut: icon("ZoomOut"),
    ReceiptText: icon("ReceiptText"),
  };
});

describe("ReceiptImageViewer", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest
      .spyOn(global, "requestAnimationFrame")
      .mockImplementation((callback) => {
        callback(0);
        return 1;
      });
    jest.spyOn(global, "cancelAnimationFrame").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("presents as a sheet and closes only after the sheet dismisses", () => {
    const onClose = jest.fn();
    let renderer;

    act(() => {
      renderer = TestRenderer.create(
        <ReceiptImageViewer visible imageUrl={null} onClose={onClose} />,
      );
    });

    expect(mockPresent).toHaveBeenCalledTimes(1);
    expect(
      renderer.root.findByProps({ testID: "receipt-viewer-sheet" }).props
        .surfaceVariant,
    ).toBe("solid-dark");

    act(() => {
      renderer.root
        .findByProps({
          accessibilityLabel: "Close receipt viewer",
        })
        .props.onPress();
    });

    expect(mockDismiss).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();

    act(() => {
      renderer.root
        .findByProps({ testID: "receipt-viewer-sheet" })
        .props.onDismiss();
    });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("shows a receipt without a currency sign for a trip with no photo", () => {
    let renderer;

    act(() => {
      renderer = TestRenderer.create(
        <ReceiptImageViewer visible imageUrl={null} onClose={jest.fn()} />,
      );
    });

    expect(
      renderer.root.findByProps({ children: "No receipt image" }),
    ).toBeDefined();
    // lucide's Receipt draws a dollar sign; ReceiptText draws lines of text.
    expect(
      renderer.root.findAllByProps({ testID: "icon-Receipt" }),
    ).toHaveLength(0);
    expect(
      renderer.root.findByProps({ testID: "icon-ReceiptText" }),
    ).toBeDefined();
  });
});
