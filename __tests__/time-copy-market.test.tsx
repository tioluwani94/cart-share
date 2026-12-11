import React from "react";
import { Text } from "react-native";
import TestRenderer, {
  act,
  type ReactTestInstance,
  type ReactTestRenderer,
} from "react-test-renderer";
import NotificationSetupScreen from "@/app/notification-setup";
import { ShoppingTimePicker } from "@/components/restocks/shopping-time-picker";
import {
  buildHouseholdMarketValue,
  HouseholdMarketContext,
  type HouseholdMarketValue,
} from "@/lib/useHouseholdMarket";

jest.mock("@react-native-community/datetimepicker", () => {
  const { View } = jest.requireActual("react-native");
  return function MockDateTimePicker(props: object) {
    return <View testID="time-picker" {...props} />;
  };
});

jest.mock("@/components/onboarding/OnboardingFormScreen", () => {
  const { Text, View } = jest.requireActual("react-native");
  return {
    OnboardingFormScreen: ({
      title,
      children,
      footer,
    }: {
      title: string;
      children?: React.ReactNode;
      footer?: React.ReactNode;
    }) => (
      <View>
        <Text>{title}</Text>
        {children}
        {footer}
      </View>
    ),
  };
});

jest.mock("@/components/ui/Button", () => {
  const { Pressable } = jest.requireActual("react-native");
  return {
    Button: ({ onPress }: { onPress?: () => void }) => <Pressable onPress={onPress} />,
  };
});

jest.mock("@/convex/_generated/api", () => ({
  api: {
    households: { getCurrentHousehold: "getCurrentHousehold" },
    notifications: {
      registerDevice: "registerDevice",
      updatePreferences: "updatePreferences",
      recalculateForHousehold: "recalculateForHousehold",
    },
  },
}));

jest.mock("convex/react", () => ({
  useQuery: () => ({ _id: "household_1" }),
  useMutation: () => jest.fn(),
}));

jest.mock("@/lib/pushNotifications", () => ({ registerForPushNotifications: jest.fn() }));

jest.mock("expo-linking", () => ({ openSettings: jest.fn() }));

jest.mock("expo-router", () => ({
  useLocalSearchParams: () => ({ origin: "activation" }),
  useRouter: () => ({ replace: jest.fn() }),
}));

jest.mock("lucide-react-native", () => {
  const { View } = jest.requireActual("react-native");
  return new Proxy(
    {},
    { get: (_target, name) => (name === "__esModule" ? true : () => <View />) },
  );
});

const GB_HOUSEHOLD = {
  marketCountryCode: "GB",
  currencyCode: "GBP",
  locale: "en-GB",
  planningTimeZone: "Europe/London",
};

/** A U.S. household on an iPhone with a 12-hour clock. */
const UNITED_STATES = buildHouseholdMarketValue(
  {
    marketCountryCode: "US",
    currencyCode: "USD",
    locale: "en-US",
    planningTimeZone: "America/Chicago",
  },
  { uses24HourClock: false },
);

/** A UK household on an iPhone switched to 12-hour time. */
const UK_TWELVE_HOUR = buildHouseholdMarketValue(GB_HOUSEHOLD, { uses24HourClock: false });

let renderer: ReactTestRenderer | undefined;

afterEach(() => {
  act(() => renderer?.unmount());
  renderer = undefined;
});

function render(element: React.ReactElement, market?: HouseholdMarketValue) {
  act(() => {
    renderer = TestRenderer.create(
      market ? (
        <HouseholdMarketContext.Provider value={market}>{element}</HouseholdMarketContext.Provider>
      ) : (
        element
      ),
    );
  });
  return renderer!;
}

function texts(tree: ReactTestRenderer): string[] {
  return tree.root
    .findAllByProps({})
    .filter((node: ReactTestInstance) => (node as { type?: unknown }).type === Text)
    .flatMap((node: ReactTestInstance) => {
      const children = node.props.children;
      const parts = Array.isArray(children) ? children : [children];
      return parts.every((part) => typeof part === "string") ? [parts.join("")] : [];
    });
}

/** The picker's label, shown time, spoken time and the native picker's clock settings. */
function picker(tree: ReactTestRenderer) {
  const button = tree.root.findAllByProps({ accessibilityLabel: "Choose shopping time" })[0];
  act(() => (button.props.onPress as () => void)());
  const native = tree.root.findAllByProps({ testID: "time-picker" })[0];
  const shown = texts(tree);
  return {
    label: shown[0],
    time: shown[1],
    spoken: (button.props.accessibilityValue as { text: string }).text,
    is24Hour: native.props.is24Hour,
    locale: native.props.locale,
  };
}

describe("the shopping time picker", () => {
  const timePicker = <ShoppingTimePicker value="14:30" onChange={jest.fn()} />;

  it("follows a 12-hour iPhone", () => {
    expect(picker(render(timePicker, UNITED_STATES))).toEqual({
      label: "Time",
      time: "2:30 PM",
      spoken: "2:30 PM",
      is24Hour: false,
      locale: undefined,
    });
  });

  it("follows a UK iPhone switched to 12-hour time", () => {
    expect(picker(render(timePicker, UK_TWELVE_HOUR))).toMatchObject({
      label: "Time",
      time: "2:30 pm",
      is24Hour: false,
    });
  });

  it("keeps the UK 24-hour picker", () => {
    expect(picker(render(timePicker))).toEqual({
      label: "Time (24-hour)",
      time: "14:30",
      spoken: "14:30",
      is24Hour: true,
      locale: undefined,
    });
  });
});

describe("notification setup's quiet hours", () => {
  const privacy = (quietHours: string) =>
    `List changes are grouped. Household activity stays quiet from ${quietHours}. Item names, prices, and receipts stay off your Lock Screen.`;

  it("uses a 12-hour iPhone's clock", () => {
    expect(texts(render(<NotificationSetupScreen />, UNITED_STATES))).toContain(
      privacy("8:00 PM–8:00 AM"),
    );
  });

  it("keeps the UK 24-hour copy", () => {
    expect(texts(render(<NotificationSetupScreen />))).toContain(privacy("20:00–08:00"));
  });
});
