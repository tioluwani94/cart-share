import React from "react";
import TestRenderer, { act, type ReactTestRenderer } from "react-test-renderer";

import HouseholdSetupScreen from "../app/household-setup";

const mockCreateHousehold = jest.fn();
const mockReplace = jest.fn();
let mockLocales: { regionCode: string | null }[] = [];
let mockCalendars: { timeZone: string | null }[] = [];

jest.mock("@/convex/_generated/api", () => ({
  api: {
    households: {
      create: "createHousehold",
      getCurrentHousehold: "getCurrentHousehold",
    },
  },
}));

jest.mock("convex/react", () => ({
  useConvex: () => ({ query: jest.fn() }),
  useMutation: () => mockCreateHousehold,
}));

jest.mock("expo-haptics", () => ({
  notificationAsync: jest.fn(),
  NotificationFeedbackType: { Success: "success", Error: "error" },
}));

jest.mock("expo-localization", () => ({
  getLocales: () => mockLocales,
  getCalendars: () => mockCalendars,
}));

jest.mock("expo-router", () => ({
  useRouter: () => ({ replace: mockReplace, push: jest.fn() }),
}));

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

jest.mock("@/components/ui/Input", () => {
  const React = jest.requireActual("react");
  return { Input: (props: object) => React.createElement("Input", props) };
});

let renderer: ReactTestRenderer;

async function createHouseholdNamed(name: string) {
  await act(async () => {
    renderer = TestRenderer.create(<HouseholdSetupScreen />);
  });
  await act(async () => {
    const field = renderer.root.findByProps({ label: "Household name" });
    (field.props.onChangeText as (text: string) => void)(name);
  });
  await act(async () => {
    const create = renderer.root.findByProps({
      accessibilityLabel: "Create household",
    });
    await (create.props.onPress as () => Promise<void>)();
  });
}

describe("HouseholdSetupScreen market", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCreateHousehold.mockResolvedValue({ householdId: "household_1" });
  });

  afterEach(() => {
    act(() => renderer?.unmount());
  });

  it("sends GB and the iPhone's zone when a London iPhone creates a household", async () => {
    mockLocales = [{ regionCode: "GB" }];
    mockCalendars = [{ timeZone: "Europe/London" }];

    await createHouseholdNamed(" The Smiths ");

    expect(mockCreateHousehold).toHaveBeenCalledTimes(1);
    expect(mockCreateHousehold.mock.calls[0][0]).toStrictEqual({
      name: "The Smiths",
      marketCountryCode: "GB",
      planningTimeZone: "Europe/London",
    });
    expect(mockReplace).toHaveBeenCalledWith("/restock-setup");
  });

  it("keeps a U.S.-region iPhone in GB while only GB is enabled", async () => {
    mockLocales = [{ regionCode: "US" }];
    mockCalendars = [{ timeZone: "America/New_York" }];

    await createHouseholdNamed("The Joneses");

    expect(mockCreateHousehold.mock.calls[0][0]).toStrictEqual({
      name: "The Joneses",
      marketCountryCode: "GB",
      planningTimeZone: "America/New_York",
    });
  });

  it("leaves the zone out when the iPhone reports none", async () => {
    mockLocales = [{ regionCode: "GB" }];
    mockCalendars = [{ timeZone: null }];

    await createHouseholdNamed("The Smiths");

    expect(mockCreateHousehold.mock.calls[0][0]).toStrictEqual({
      name: "The Smiths",
      marketCountryCode: "GB",
    });
  });
});
