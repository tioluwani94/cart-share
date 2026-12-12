import fs from "node:fs";
import path from "node:path";
import React from "react";
import TestRenderer, { act } from "react-test-renderer";

import appConfig from "../app.json";
import AuthLayout from "@/app/(auth)/_layout";

// Apps built with the iOS 27 SDK ignore UIApplication's status bar setters,
// which React Native's StatusBar (and expo-status-bar, which wraps it) call.
// Screens set their style with react-native-screens' statusBarStyle option,
// which needs view-controller-based status bar appearance.

const mockStackProps: Record<string, unknown>[] = [];

jest.mock("expo-router", () => {
  const Stack = (props: Record<string, unknown>) => {
    mockStackProps.push(props);
    return null;
  };
  Stack.Screen = function Screen() {
    return null;
  };
  return { Stack };
});

const projectRoot = path.join(__dirname, "..");
const read = (file: string) =>
  fs.readFileSync(path.join(projectRoot, file), "utf8");
// XML without the whitespace between its elements.
const compact = (xml: string) => xml.replace(/>\s+</g, "><").trim();

// The folders the app bundle is built from.
const sourceRoots = ["app", "components", "lib"];

function collectSourceFiles(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return collectSourceFiles(entryPath);
    return /\.(ts|tsx|js|jsx)$/.test(entry.name) &&
      !/\.test\.(ts|tsx|js|jsx)$/.test(entry.name)
      ? [entryPath]
      : [];
  });
}

function importsReactNativeStatusBar(source: string) {
  const reactNativeImports = source.matchAll(
    /import\s*{([^}]*)}\s*from\s*["']react-native["']/g,
  );
  return [...reactNativeImports].some((match) =>
    match[1]
      .split(",")
      .map((name) => name.trim())
      .includes("StatusBar"),
  );
}

describe("status bar appearance", () => {
  it("asks for view-controller-based appearance in the Expo config", () => {
    // Prebuild writes this to Info.plist. Expo Router reads it at runtime and
    // then stops rendering its own React Native StatusBar.
    expect(
      appConfig.expo.ios.infoPlist.UIViewControllerBasedStatusBarAppearance,
    ).toBe(true);
  });

  it("uses view-controller-based appearance in the native project", () => {
    expect(compact(read("ios/CartShare/Info.plist"))).toContain(
      "<key>UIViewControllerBasedStatusBarAppearance</key><true/>",
    );
  });

  it("sets styles with screen options, not React Native's StatusBar", () => {
    const statusBarUsers = sourceRoots
      .flatMap((root) => collectSourceFiles(path.join(projectRoot, root)))
      .filter((filePath) => {
        const source = fs.readFileSync(filePath, "utf8");
        return (
          /["']expo-status-bar["']/.test(source) ||
          importsReactNativeStatusBar(source)
        );
      })
      .map((filePath) => path.relative(projectRoot, filePath));

    expect(statusBarUsers).toEqual([]);
  });

  it("gives the root stack's screens dark text by default", () => {
    // A screen without a style of its own shows its nearest parent screen's.
    // The root stack's screens, the tabs among them, have no parent.
    expect(read("app/_layout.tsx")).toMatch(/statusBarStyle:\s*"dark"/);
  });

  it("shows light text on the coral welcome and dark text on sign-in", () => {
    mockStackProps.length = 0;
    act(() => {
      TestRenderer.create(<AuthLayout />);
    });

    const { screenOptions } = mockStackProps[mockStackProps.length - 1];
    const optionsFor = (name: string) =>
      typeof screenOptions === "function"
        ? screenOptions({ route: { key: name, name } })
        : screenOptions;

    expect(optionsFor("welcome")).toMatchObject({ statusBarStyle: "light" });
    expect(optionsFor("sign-in")).toMatchObject({ statusBarStyle: "dark" });
  });
});
