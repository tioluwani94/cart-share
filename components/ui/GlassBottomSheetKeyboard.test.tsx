import React from "react";
import TestRenderer, {
  act,
  type ReactTestRenderer,
} from "react-test-renderer";
import {
  DeviceEventEmitter,
  Dimensions,
  Keyboard,
  TextInput,
  type KeyboardEvent,
} from "react-native";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";

import { AmountInput } from "./AmountInput";
import {
  GlassBottomSheet,
  GlassBottomSheetScrollView,
  GlassBottomSheetView,
} from "./GlassBottomSheet";
import { Input } from "./Input";

const mockBottomSheetModalProps = jest.fn();
const mockScrollTo = jest.fn();
// The sheet's scroll view while the keyboard is open: a 432 pt viewport over
// 610 pt of content, as on a 6.3-inch iPhone.
const mockContentView = {
  measure: (
    callback: (
      x: number,
      y: number,
      width: number,
      height: number,
      pageX: number,
      pageY: number,
    ) => void,
  ) => callback(0, 0, 354, 610, 24, 110),
};

jest.mock("@gorhom/bottom-sheet", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");
  const { TextInput: MockTextInput, View: MockView } = jest.requireActual<
    typeof import("react-native")
  >("react-native");

  return {
    BottomSheetBackdrop: MockView,
    BottomSheetModal: mockReact.forwardRef(
      (
        props: { children?: React.ReactNode },
        _ref: React.ForwardedRef<unknown>,
      ) => {
        mockBottomSheetModalProps(props);
        return <MockView>{props.children}</MockView>;
      },
    ),
    BottomSheetScrollView: mockReact.forwardRef(
      (
        props: React.ComponentProps<typeof MockView>,
        ref: React.ForwardedRef<unknown>,
      ) => {
        mockReact.useImperativeHandle(ref, () => ({
          getInnerViewRef: () => mockContentView,
          measure: (
            callback: (
              x: number,
              y: number,
              width: number,
              height: number,
              pageX: number,
              pageY: number,
            ) => void,
          ) => callback(0, 0, 402, 432, 0, 86),
          scrollTo: mockScrollTo,
        }));

        return (
          <MockView {...props} testID="mock-bottom-sheet-scroll-view" />
        );
      },
    ),
    BottomSheetTextInput: mockReact.forwardRef(
      (
        props: React.ComponentProps<typeof MockTextInput>,
        _ref: React.ForwardedRef<unknown>,
      ) => (
        <MockTextInput
          {...props}
          testID="gorhom-bottom-sheet-text-input"
        />
      ),
    ),
    BottomSheetView: MockView,
    useBottomSheetSpringConfigs: () => ({}),
  };
});

jest.mock("expo-blur", () => {
  const { View: MockView } = jest.requireActual<typeof import("react-native")>(
    "react-native",
  );
  return { BlurView: MockView };
});

jest.mock("react-native-reanimated", () => {
  const { View: MockView } = jest.requireActual<typeof import("react-native")>(
    "react-native",
  );
  return {
    __esModule: true,
    default: { View: MockView },
    ReduceMotion: { System: "system" },
    Easing: { bezier: () => jest.fn() },
    interpolate: (_value: number, _input: number[], output: number[]) =>
      output[0],
    interpolateColor: (
      _value: number,
      _input: number[],
      output: string[],
    ) => output[0],
    useAnimatedStyle: (factory: () => object) => factory(),
    useReducedMotion: () => true,
    useSharedValue: (initialValue: number) => ({
      current: initialValue,
      get() {
        return this.current;
      },
      set(nextValue: number) {
        this.current = nextValue;
      },
    }),
    withTiming: (value: number) => value,
  };
});

jest.mock("./useReduceTransparency", () => ({
  useReduceTransparency: () => false,
}));

describe("GlassBottomSheet keyboard handling", () => {
  beforeEach(() => {
    mockBottomSheetModalProps.mockClear();
    mockScrollTo.mockClear();
  });

  afterEach(() => jest.restoreAllMocks());

  it("automatically registers shared inputs with Gorhom keyboard handling", () => {
    let renderer: ReactTestRenderer;

    act(() => {
      renderer = TestRenderer.create(
        <GlassBottomSheet>
          <GlassBottomSheetView>
            <Input label="Budget" />
          </GlassBottomSheetView>
        </GlassBottomSheet>,
      );
    });

    expect(
      renderer!.root.findByProps({
        testID: "gorhom-bottom-sheet-text-input",
      }),
    ).toBeDefined();
  });

  it("keeps amount inputs keyboard-aware inside a sheet", () => {
    let renderer: ReactTestRenderer;

    act(() => {
      renderer = TestRenderer.create(
        <GlassBottomSheet>
          <GlassBottomSheetView>
            <AmountInput
              label="Budget"
              value="400"
              onChangeText={jest.fn()}
            />
          </GlassBottomSheetView>
        </GlassBottomSheet>,
      );
    });

    const input = renderer!.root.findByProps({
      testID: "gorhom-bottom-sheet-text-input",
    });

    expect(input.props.keyboardType).toBe("decimal-pad");
    expect(input.props.value).toBe("400");
  });

  it("gives every scrolling sheet tap-through and drag-to-dismiss defaults", () => {
    const dismissSpy = jest
      .spyOn(Keyboard, "dismiss")
      .mockImplementation(jest.fn());
    const onScrollBeginDrag = jest.fn();
    let renderer: ReactTestRenderer;

    act(() => {
      renderer = TestRenderer.create(
        <GlassBottomSheet>
          <GlassBottomSheetScrollView
            testID="keyboard-safe-sheet-scroll"
            onScrollBeginDrag={onScrollBeginDrag}
          >
            <Input label="Name" />
          </GlassBottomSheetScrollView>
        </GlassBottomSheet>,
      );
    });

    const scrollView = renderer!.root.findByProps({
      testID: "mock-bottom-sheet-scroll-view",
    });
    const scrollProps = scrollView.props as {
      keyboardDismissMode?: string;
      keyboardShouldPersistTaps?: string;
      onScrollBeginDrag?: (event: { nativeEvent: object }) => void;
    };

    expect(scrollProps.keyboardDismissMode).toBe("on-drag");
    expect(scrollProps.keyboardShouldPersistTaps).toBe("handled");

    act(() => scrollProps.onScrollBeginDrag?.({ nativeEvent: {} }));

    expect(dismissSpy).toHaveBeenCalledTimes(1);
    expect(onScrollBeginDrag).toHaveBeenCalledTimes(1);
    dismissSpy.mockRestore();
  });

  it("keeps a raised sheet below the status bar without changing its resting height", () => {
    const windowHeight = Dimensions.get("window").height;

    act(() => {
      TestRenderer.create(
        <SafeAreaInsetsContext.Provider
          value={{ top: 62, right: 0, bottom: 34, left: 0 }}
        >
          <GlassBottomSheet snapPoints={["72%"]}>
            <GlassBottomSheetView>
              <Input label="Name" />
            </GlassBottomSheetView>
          </GlassBottomSheet>
        </SafeAreaInsetsContext.Provider>,
      );
    });

    expect(mockBottomSheetModalProps).toHaveBeenLastCalledWith(
      expect.objectContaining({
        topInset: 62,
        snapPoints: [(72 * windowHeight) / 100],
      }),
    );
  });

  describe("with a field focused", () => {
    const keyboardShown: KeyboardEvent = {
      duration: 250,
      easing: "keyboard",
      endCoordinates: { screenX: 0, screenY: 518, width: 402, height: 356 },
      startCoordinates: { screenX: 0, screenY: 874, width: 402, height: 0 },
      isEventFromThisApp: true,
    };

    const renderers: ReactTestRenderer[] = [];

    afterEach(() => {
      act(() => renderers.splice(0).forEach((item) => item.unmount()));
    });

    function renderSheetWithFocusedField() {
      let renderer: ReactTestRenderer;
      // The focused field sits 236 pt down the sheet's content.
      jest.spyOn(TextInput.State, "currentlyFocusedInput").mockReturnValue({
        measureLayout: (
          _relativeTo: unknown,
          onSuccess: (
            left: number,
            top: number,
            width: number,
            height: number,
          ) => void,
        ) => onSuccess(0, 236, 354, 52),
      } as unknown as ReturnType<typeof TextInput.State.currentlyFocusedInput>);

      act(() => {
        renderer = TestRenderer.create(
          <GlassBottomSheet>
            <GlassBottomSheetScrollView>
              <Input label="Trip budget" />
            </GlassBottomSheetScrollView>
          </GlassBottomSheet>,
        );
      });

      renderers.push(renderer!);
      const input = renderer!.root.findByProps({
        testID: "gorhom-bottom-sheet-text-input",
      });
      return input.props as {
        onFocus: (event: { nativeEvent: { target: number } }) => void;
      };
    }

    it("brings the field and the sheet's actions above the keyboard once it opens", async () => {
      jest.spyOn(Keyboard, "isVisible").mockReturnValue(false);
      const input = renderSheetWithFocusedField();

      act(() => input.onFocus({ nativeEvent: { target: 42 } }));
      expect(mockScrollTo).not.toHaveBeenCalled();

      await act(async () => {
        DeviceEventEmitter.emit("keyboardDidShow", keyboardShown);
      });

      expect(mockScrollTo).toHaveBeenCalledWith({
        x: 0,
        y: 178,
        animated: true,
      });
    });

    it("reveals a field focused while the keyboard is already open", async () => {
      jest.spyOn(Keyboard, "isVisible").mockReturnValue(true);
      const input = renderSheetWithFocusedField();

      await act(async () => input.onFocus({ nativeEvent: { target: 42 } }));

      expect(mockScrollTo).toHaveBeenCalledWith({
        x: 0,
        y: 178,
        animated: true,
      });
    });

    it("stays put when the keyboard belongs to a field outside the sheet", async () => {
      renderSheetWithFocusedField();

      await act(async () => {
        DeviceEventEmitter.emit("keyboardDidShow", keyboardShown);
      });

      expect(mockScrollTo).not.toHaveBeenCalled();
    });
  });
});
