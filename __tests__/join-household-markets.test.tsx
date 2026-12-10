import React from "react";
import TestRenderer, { act, type ReactTestRenderer } from "react-test-renderer";

import JoinHouseholdScreen from "../app/join-household";

const mockJoinHousehold = jest.fn();

jest.mock("@/convex/_generated/api", () => ({
  api: { households: { join: "joinHousehold" } },
}));

jest.mock("convex/react", () => ({
  useMutation: () => mockJoinHousehold,
}));

jest.mock("expo-haptics", () => ({
  notificationAsync: jest.fn(),
  NotificationFeedbackType: { Success: "success", Error: "error" },
}));

jest.mock("expo-router", () => ({
  useRouter: () => ({ replace: jest.fn(), back: jest.fn() }),
}));

jest.mock("react-native-reanimated", () => {
  const { Text } = jest.requireActual("react-native");
  const transition: Record<string, () => unknown> = {};
  transition.duration = () => transition;
  transition.easing = () => transition;
  return {
    __esModule: true,
    default: { Text },
    Easing: { bezier: () => jest.fn() },
    FadeIn: transition,
  };
});

jest.mock("@/components/onboarding/OnboardingFormScreen", () => {
  const React = jest.requireActual("react");
  return {
    OnboardingFormScreen: ({
      children,
      footer,
      ...props
    }: {
      children?: React.ReactNode;
      footer?: React.ReactNode;
    }) => React.createElement("Form", props, children, footer),
  };
});

jest.mock("@/components/ui/Button", () => {
  const React = jest.requireActual("react");
  return { Button: (props: object) => React.createElement("Button", props) };
});

jest.mock("@/components/ui/CodeInput", () => {
  const React = jest.requireActual("react");
  return {
    CodeInput: (props: object) => React.createElement("CodeInput", props),
  };
});

let renderer: ReactTestRenderer | undefined;

afterEach(() => {
  act(() => renderer?.unmount());
  renderer = undefined;
});

describe("joining a household", () => {
  it("tells the server this build can show a household in any market", async () => {
    mockJoinHousehold.mockResolvedValue(undefined);
    await act(async () => {
      renderer = TestRenderer.create(<JoinHouseholdScreen />);
    });
    const codeInput = renderer!.root.findByProps({ length: 6 });
    await act(async () => {
      (codeInput.props.onChange as (value: string) => void)("ABC234");
    });
    const join = renderer!.root.findByProps({ accessibilityLabel: "Join household" });
    await act(async () => {
      await (join.props.onPress as () => Promise<void>)();
    });

    expect(mockJoinHousehold).toHaveBeenCalledWith({
      inviteCode: "ABC234",
      supportsMarkets: true,
    });
  });
});
