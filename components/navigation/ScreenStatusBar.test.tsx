import React from "react";
import TestRenderer, { act, type ReactTestRenderer } from "react-test-renderer";
import { ScreenStatusBar } from "./ScreenStatusBar";

const mockScreenOptions: unknown[] = [];

jest.mock("expo-router", () => ({
  Stack: {
    Screen: ({ options }: { options: unknown }) => {
      mockScreenOptions.push(options);
      return null;
    },
  },
}));

describe("ScreenStatusBar", () => {
  beforeEach(() => {
    mockScreenOptions.length = 0;
  });

  it("sets the style as its stack screen's statusBarStyle option", () => {
    act(() => {
      TestRenderer.create(<ScreenStatusBar style="light" />);
    });

    expect(mockScreenOptions).toEqual([{ statusBarStyle: "light" }]);
  });

  it("passes the same options until the style changes", () => {
    let renderer: ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(<ScreenStatusBar style="dark" />);
    });
    act(() => {
      renderer.update(<ScreenStatusBar style="dark" />);
    });
    act(() => {
      renderer.update(<ScreenStatusBar style="light" />);
    });

    // Expo Router calls setOptions whenever the options object changes.
    expect(mockScreenOptions).toHaveLength(3);
    expect(mockScreenOptions[1]).toBe(mockScreenOptions[0]);
    expect(mockScreenOptions[2]).toEqual({ statusBarStyle: "light" });
  });
});
