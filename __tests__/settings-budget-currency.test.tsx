import { ConvexError } from "convex/values";
import React from "react";
import TestRenderer, {
  act,
  type ReactTestInstance,
  type ReactTestRenderer,
} from "react-test-renderer";
import SettingsScreen from "@/app/settings";
import { BudgetEditSheet } from "@/components/settings";
import { CURRENCY_MISMATCH_MESSAGE } from "@/lib/currencyRefusal";
import {
  buildHouseholdMarketValue,
  HouseholdMarketContext,
  type HouseholdMarketValue,
} from "@/lib/useHouseholdMarket";

let mockPreferences: Record<string, unknown>;
const mockSetMonthlyBudget = jest.fn();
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
  useMutation: (mutation: string) =>
    mutation === "setMonthlyBudget"
      ? mockSetMonthlyBudget
      : jest.fn(async () => ({ success: true })),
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

const NEW_YORK = buildHouseholdMarketValue({
  marketCountryCode: "US",
  currencyCode: "USD",
  locale: "en-US",
  planningTimeZone: "America/New_York",
});

let renderer: ReactTestRenderer | undefined;

beforeEach(() => {
  mockPreferences = {
    analyticsConsent: "denied",
    restockNotificationsEnabled: true,
    householdActivityEnabled: true,
    notificationTimeMinutesLocal: 18 * 60,
    notificationTimeZone: "Europe/London",
  };
  mockSetMonthlyBudget.mockReset().mockResolvedValue(null);
  jest.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  act(() => renderer?.unmount());
  renderer = undefined;
  jest.restoreAllMocks();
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

/** The monthly budget sheet (this repo's renderer types omit `type`). */
function budgetSheet(tree: ReactTestRenderer): ReactTestInstance {
  const [sheet] = tree.root
    .findAllByProps({})
    .filter(
      (node: ReactTestInstance) =>
        (node as { type?: unknown }).type === BudgetEditSheet,
    );
  if (!sheet) throw new Error("No budget sheet");
  return sheet;
}

async function saveBudget(tree: ReactTestRenderer, typed: string) {
  act(() => {
    (budgetSheet(tree).props.onChangeText as (value: string) => void)(typed);
  });
  await act(async () => {
    await (budgetSheet(tree).props.onSave as () => Promise<void>)();
  });
}

describe("saving the monthly budget", () => {
  it("names dollars with a U.S. household's budget", async () => {
    const tree = await renderSettings(NEW_YORK);

    await saveBudget(tree, "500");

    expect(mockSetMonthlyBudget).toHaveBeenCalledWith({
      monthlyBudgetPence: 50_000,
      expectedCurrencyCode: "USD",
    });
  });

  it("saves a UK household's budget exactly as before", async () => {
    const tree = await renderSettings();

    await saveBudget(tree, "500");

    expect(mockSetMonthlyBudget.mock.calls[0][0]).toStrictEqual({
      monthlyBudgetPence: 50_000,
    });
  });

  it("names no currency when the budget is removed", async () => {
    const tree = await renderSettings(NEW_YORK);

    await saveBudget(tree, "");

    expect(mockSetMonthlyBudget).toHaveBeenCalledTimes(1);
    expect(mockSetMonthlyBudget.mock.calls[0][0]).not.toHaveProperty(
      "expectedCurrencyCode",
    );
  });

  it("shows the server's reason when it refuses a budget in another currency", async () => {
    mockSetMonthlyBudget.mockRejectedValue(
      new ConvexError(CURRENCY_MISMATCH_MESSAGE),
    );
    const tree = await renderSettings(NEW_YORK);

    await saveBudget(tree, "500");

    expect(budgetSheet(tree).props.error).toBe(CURRENCY_MISMATCH_MESSAGE);
  });

  it("keeps the usual message for any other failure", async () => {
    mockSetMonthlyBudget.mockRejectedValue(new Error("Network"));
    const tree = await renderSettings(NEW_YORK);

    await saveBudget(tree, "500");

    expect(budgetSheet(tree).props.error).toBe(
      "Couldn't save the budget. Please try again.",
    );
  });
});
