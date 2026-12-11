import { TextInput } from "react-native";

import { getKeyboardRevealOffset, revealFocusedInput } from "./keyboardReveal";

type MeasureCallback = (
  x: number,
  y: number,
  width: number,
  height: number,
  pageX: number,
  pageY: number,
) => void;
type MeasureLayoutCallback = (
  left: number,
  top: number,
  width: number,
  height: number,
) => void;

describe("getKeyboardRevealOffset", () => {
  it("brings a focused field and the actions after it above the keyboard", () => {
    // Content 610 tall in a 432 viewport: scrolling to the end keeps the
    // field (236-288) in view and shows the sheet's button below it.
    expect(
      getKeyboardRevealOffset({
        viewportHeight: 432,
        contentHeight: 610,
        fieldTop: 236,
        fieldHeight: 52,
      }),
    ).toBe(178);
  });

  it("keeps the focused field in view when everything after it cannot fit too", () => {
    expect(
      getKeyboardRevealOffset({
        viewportHeight: 432,
        contentHeight: 900,
        fieldTop: 150,
        fieldHeight: 52,
      }),
    ).toBe(126);
  });

  it("keeps the focused field clear of a floating header", () => {
    expect(
      getKeyboardRevealOffset({
        viewportHeight: 518,
        contentHeight: 900,
        fieldTop: 300,
        fieldHeight: 60,
        topInset: 117,
      }),
    ).toBe(159);
  });

  it("shows the end of a field taller than the space above the keyboard", () => {
    expect(
      getKeyboardRevealOffset({
        viewportHeight: 200,
        contentHeight: 800,
        fieldTop: 100,
        fieldHeight: 300,
      }),
    ).toBe(224);
  });

  it("does not scroll content that already fits above the keyboard", () => {
    expect(
      getKeyboardRevealOffset({
        viewportHeight: 432,
        contentHeight: 400,
        fieldTop: 300,
        fieldHeight: 52,
      }),
    ).toBe(0);
  });

  it("never scrolls past the end of the content", () => {
    expect(
      getKeyboardRevealOffset({
        viewportHeight: 432,
        contentHeight: 500,
        fieldTop: 440,
        fieldHeight: 52,
      }),
    ).toBe(68);
  });
});

describe("revealFocusedInput", () => {
  const contentView = {
    measure: (callback: MeasureCallback) => callback(0, 0, 354, 610, 24, 110),
  };

  function scrollViewWithViewport(viewportHeight: number) {
    return {
      measure: (callback: MeasureCallback) =>
        callback(0, 0, 402, viewportHeight, 0, 86),
      getInnerViewRef: () => contentView,
      scrollTo: jest.fn(),
    };
  }

  function focusInput(
    measureLayout: (
      relativeTo: unknown,
      onSuccess: MeasureLayoutCallback,
      onFail: () => void,
    ) => void,
  ) {
    return jest
      .spyOn(TextInput.State, "currentlyFocusedInput")
      .mockReturnValue({ measureLayout } as unknown as ReturnType<
        typeof TextInput.State.currentlyFocusedInput
      >);
  }

  afterEach(() => jest.restoreAllMocks());

  it("scrolls the measured content so the focused field and its actions clear the keyboard", async () => {
    const scrollView = scrollViewWithViewport(432);
    const measureLayout = jest.fn(
      (_relativeTo: unknown, onSuccess: MeasureLayoutCallback) =>
        onSuccess(0, 236, 354, 52),
    );
    focusInput(measureLayout);

    await revealFocusedInput(scrollView);

    expect(measureLayout.mock.calls[0][0]).toBe(contentView);
    expect(scrollView.scrollTo).toHaveBeenCalledWith({
      x: 0,
      y: 178,
      animated: true,
    });
  });

  it("allows for a floating header over the top of the scroll view", async () => {
    const scrollView = scrollViewWithViewport(300);
    focusInput((_relativeTo, onSuccess) => onSuccess(0, 236, 354, 52));

    await revealFocusedInput(scrollView, { topInset: 117 });

    expect(scrollView.scrollTo).toHaveBeenCalledWith({
      x: 0,
      y: 95,
      animated: true,
    });
  });

  it("leaves the scroll position alone when the focused field is somewhere else", async () => {
    const scrollView = scrollViewWithViewport(432);
    focusInput((_relativeTo, _onSuccess, onFail) => onFail());

    await revealFocusedInput(scrollView);

    expect(scrollView.scrollTo).not.toHaveBeenCalled();
  });

  it("does nothing when no field is focused", async () => {
    const scrollView = scrollViewWithViewport(432);
    jest
      .spyOn(TextInput.State, "currentlyFocusedInput")
      .mockReturnValue(
        null as unknown as ReturnType<
          typeof TextInput.State.currentlyFocusedInput
        >,
      );

    await revealFocusedInput(scrollView);

    expect(scrollView.scrollTo).not.toHaveBeenCalled();
  });

  it("does nothing for a scroll view it cannot measure", async () => {
    focusInput((_relativeTo, onSuccess) => onSuccess(0, 236, 354, 52));

    await expect(
      revealFocusedInput({ scrollTo: jest.fn() }),
    ).resolves.toBeUndefined();
  });
});
