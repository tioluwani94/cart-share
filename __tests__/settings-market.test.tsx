import React from "react";
import { Text } from "react-native";
import TestRenderer, {
  act,
  type ReactTestInstance,
  type ReactTestRenderer,
} from "react-test-renderer";
import SettingsScreen from "@/app/settings";
import {
  buildHouseholdMarketValue,
  HouseholdMarketContext,
  type HouseholdMarketValue,
} from "@/lib/useHouseholdMarket";

let mockPreferences: Record<string, unknown>;
const mockHousehold = {
  _id: "household_1",
  name: "Test household",
  inviteCode: "ABC123",
  userRole: "owner",
  monthlyBudgetPence: 40_000,
  members: [
    { _id: "membership_1", userId: "user_1", role: "owner", user: { name: "Test User" } },
  ],
};

jest.mock("@/convex/_generated/api", () => ({
  api: {
    users: { getCurrentUser: "getCurrentUser", updateDisplayName: "updateDisplayName" },
    households: { getCurrentHousehold: "getCurrentHousehold", setMonthlyBudget: "setMonthlyBudget" },
    notifications: {
      getPreferences: "getPreferences",
      disableAllDevices: "disableAllDevices",
      disableDevice: "disableDevice",
      updatePreferences: "updatePreferences",
      registerDevice: "registerDevice",
      recalculateForHousehold: "recalculateForHousehold",
    },
    lists: { getArchivedByHousehold: "getArchivedByHousehold", unarchive: "unarchive" },
  },
}));

jest.mock("convex/react", () => ({
  useConvexAuth: () => ({ isAuthenticated: true }),
  useQuery: (query: string, args?: unknown) => {
    if (args === "skip") return undefined;
    if (query === "getCurrentUser") return { _id: "user_1", name: "Test User" };
    if (query === "getCurrentHousehold") return mockHousehold;
    if (query === "getPreferences") return mockPreferences;
    if (query === "getArchivedByHousehold") return [];
    return undefined;
  },
  useMutation: () => jest.fn(async () => ({ success: true })),
}));

jest.mock("@/lib/useNetworkStatus", () => ({ useIsOnline: () => true }));

jest.mock("@clerk/expo", () => ({
  useAuth: () => ({ signOut: jest.fn() }),
  useUser: () => ({ user: { delete: jest.fn() } }),
  isClerkAPIResponseError: () => false,
}));

jest.mock("@/lib/AnalyticsContext", () => ({
  useAnalytics: () => ({ reset: jest.fn(), setConsent: jest.fn(), track: jest.fn() }),
}));

jest.mock("@/lib/pushNotifications", () => ({
  getCurrentDeviceId: jest.fn(),
  registerForPushNotifications: jest.fn(),
}));

jest.mock("expo-router", () => ({
  useRouter: () => ({ back: jest.fn(), replace: jest.fn(), setParams: jest.fn() }),
  useLocalSearchParams: () => ({}),
}));

jest.mock("@/lib/storage", () => ({ clearAllOrThrow: jest.fn() }));

jest.mock("@/lib/accountDeletionCleanup", () => ({
  markAccountDeletionCleanupRequired: jest.fn(),
  cancelAccountDeletionCleanup: jest.fn(),
  finishAccountDeletionLocalCleanup: jest.fn(),
}));

jest.mock("@/components/ui", () => {
  const React = jest.requireActual("react");
  const { Pressable, Text, TextInput, View } = jest.requireActual("react-native");
  return {
    Button: ({
      children,
      onPress,
      accessibilityLabel,
    }: {
      children?: React.ReactNode;
      onPress?: () => void;
      accessibilityLabel?: string;
    }) => (
      <Pressable onPress={onPress} accessibilityLabel={accessibilityLabel}>
        {typeof children === "string" ? <Text>{children}</Text> : children}
      </Pressable>
    ),
    GlassSegmentedControl: ({
      options,
    }: {
      options: { value: string; label: string; accessibilityLabel?: string }[];
    }) => (
      <View>
        {options.map((option) => (
          <Pressable key={option.value} accessibilityLabel={option.accessibilityLabel ?? option.label}>
            <Text>{option.label}</Text>
          </Pressable>
        ))}
      </View>
    ),
    GlassBottomSheet: React.forwardRef(function MockGlassBottomSheet(
      { children }: { children?: React.ReactNode },
      ref: React.Ref<unknown>,
    ) {
      React.useImperativeHandle(ref, () => ({ present: jest.fn(), dismiss: jest.fn() }));
      return <View>{children}</View>;
    }),
    GlassBottomSheetView: View,
    GlassBottomSheetScrollView: View,
    GlassSheetHeader: ({ title, description }: { title: string; description?: string }) => (
      <View>
        <Text>{title}</Text>
        {description ? <Text>{description}</Text> : null}
      </View>
    ),
    Input: ({ value, accessibilityLabel }: { value?: string; accessibilityLabel?: string }) => (
      <TextInput value={value} accessibilityLabel={accessibilityLabel} />
    ),
    AmountInput: ({ value, accessibilityLabel }: { value?: string; accessibilityLabel?: string }) => (
      <TextInput value={value} accessibilityLabel={accessibilityLabel} />
    ),
    PageHeader: () => <View />,
    usePageHeaderHeight: () => 103,
    useToast: () => ({ showToast: jest.fn() }),
    UserAvatar: () => <View />,
  };
});

jest.mock("lucide-react-native", () => {
  const { View } = jest.requireActual("react-native");
  return new Proxy(
    {},
    { get: (_target, name) => (name === "__esModule" ? true : () => <View />) },
  );
});

jest.mock("react-native-reanimated", () => {
  const { View } = jest.requireActual("react-native");
  return {
    __esModule: true,
    default: { View },
    Easing: { bezier: () => jest.fn() },
    LinearTransition: { duration: () => ({ reduceMotion: () => undefined }) },
    ReduceMotion: { System: "system" },
    useAnimatedStyle: (factory: () => object) => factory(),
    useReducedMotion: () => true,
    useSharedValue: (initialValue: unknown) => ({ get: () => initialValue, set: jest.fn() }),
    withTiming: (value: unknown) => value,
  };
});

/** A New York household on an iPhone that uses a 12-hour clock. */
const NEW_YORK = buildHouseholdMarketValue(
  {
    marketCountryCode: "US",
    currencyCode: "USD",
    locale: "en-US",
    planningTimeZone: "America/New_York",
  },
  { uses24HourClock: false },
);

let renderer: ReactTestRenderer | undefined;

beforeEach(() => {
  mockPreferences = {
    analyticsConsent: "denied",
    restockNotificationsEnabled: true,
    householdActivityEnabled: true,
    notificationTimeMinutesLocal: 18 * 60,
    notificationTimeZone: "Europe/London",
  };
});

afterEach(() => {
  act(() => renderer?.unmount());
  renderer = undefined;
});

async function renderSettings(market?: HouseholdMarketValue) {
  await act(async () => {
    renderer = TestRenderer.create(
      market ? (
        <HouseholdMarketContext.Provider value={market}>
          <SettingsScreen />
        </HouseholdMarketContext.Provider>
      ) : (
        <SettingsScreen />
      ),
    );
  });
  return renderer!;
}

/** Text whose children are all strings, joined. */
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

function labels(tree: ReactTestRenderer): string[] {
  return tree.root
    .findAllByProps({})
    .map((node: ReactTestInstance) => node.props.accessibilityLabel)
    .filter((label): label is string => typeof label === "string");
}

describe("reminder times in Settings", () => {
  it("shows a 12-hour iPhone the times, quiet hours and city on its own clock", async () => {
    mockPreferences.notificationTimeZone = "America/New_York";
    const tree = await renderSettings(NEW_YORK);
    const shown = texts(tree);
    expect(shown).toContain("Quiet hours 8:00 PM–8:00 AM · New York");
    expect(shown).toContain(
      "Grouped list changes and finished shops from your partner · quiet hours 8:00 PM–8:00 AM",
    );
    expect(shown).toContain(
      "Choose when restock prompts should arrive. We still keep 8:00 PM–8:00 AM quiet.",
    );
    expect(labels(tree)).toEqual(
      expect.arrayContaining([
        "Edit monthly grocery budget, current value $400.00",
        "Change restock reminder time, current time 6:00 PM",
        "Send restock reminders at 9:00 AM",
        "Send restock reminders at 1:00 PM",
        "Send restock reminders at 6:00 PM",
      ]),
    );
  });

  it("keeps the UK 24-hour copy and names the city", async () => {
    const tree = await renderSettings();
    const shown = texts(tree);
    expect(shown).toContain("Quiet hours 20:00–08:00 · London");
    expect(shown).toContain(
      "Grouped list changes and finished shops from your partner · quiet hours 20:00–08:00",
    );
    expect(shown).toContain(
      "Choose when restock prompts should arrive. We still keep 20:00–08:00 quiet.",
    );
    expect(labels(tree)).toEqual(
      expect.arrayContaining([
        "Edit monthly grocery budget, current value £400.00",
        "Change restock reminder time, current time 18:00",
        "Send restock reminders at 09:00",
        "Send restock reminders at 13:00",
        "Send restock reminders at 18:00",
      ]),
    );
  });
});
