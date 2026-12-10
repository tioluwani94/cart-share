import React from "react";
import TestRenderer, { act, type ReactTestRenderer } from "react-test-renderer";
import { ConvexError } from "convex/values";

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

/** Builds the error the Convex client throws for a server ConvexError. */
function convexClientError(data: string) {
  const error = new ConvexError<string>(
    "[CONVEX M(households:join)] [Request ID: 1a2b3c] Server Error\n  Called by client",
  );
  error.data = data;
  return error;
}

let renderer: ReactTestRenderer;

async function joinWithCode(code: string) {
  await act(async () => {
    renderer = TestRenderer.create(<JoinHouseholdScreen />);
  });
  const codeInput = renderer.root.findByProps({ length: 6 });
  await act(async () => {
    (codeInput.props.onChange as (value: string) => void)(code);
  });
  const join = renderer.root.findByProps({
    accessibilityLabel: "Join household",
  });
  await act(async () => {
    await (join.props.onPress as () => Promise<void>)();
  });
}

function shownError() {
  return renderer.root.findAllByProps({ accessibilityRole: "alert" })[0]?.props
    .children;
}

describe("JoinHouseholdScreen errors", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    act(() => renderer?.unmount());
  });

  it("shows a ConvexError's own message, not Convex's wrapper text", async () => {
    mockJoinHousehold.mockRejectedValue(
      convexClientError("Update OurPantry to join this household."),
    );

    await joinWithCode("ABC234");

    expect(shownError()).toBe("Update OurPantry to join this household.");
  });

  it("still shows a plain error's message", async () => {
    mockJoinHousehold.mockRejectedValue(
      new Error("This household is already full!"),
    );

    await joinWithCode("ABC234");

    expect(shownError()).toBe("This household is already full!");
  });
});
