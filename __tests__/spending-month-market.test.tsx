import React from "react";
import TestRenderer, { act, type ReactTestRenderer } from "react-test-renderer";
import AnalyticsScreen from "../app/(tabs)/analytics";
import {
  buildHouseholdMarketValue,
  HouseholdMarketContext,
} from "@/lib/useHouseholdMarket";

const mockQueryArgs = new Map<string, unknown>();
let mockHousehold: Record<string, unknown> = {};
let mockTotalMonth: unknown;

jest.mock("@/convex/_generated/api", () => ({
  api: {
    households: { getCurrentHousehold: "getCurrentHousehold" },
    sessions: {
      getMonthlyTotal: "getMonthlyTotal",
      getMonthlySpendingHistory: "getMonthlySpendingHistory",
      getByHousehold: "getByHousehold",
    },
  },
}));

jest.mock("convex/react", () => ({
  useQuery: (query: string, args?: unknown) => {
    if (args === "skip") return undefined;
    mockQueryArgs.set(query, args);
    if (query === "getCurrentHousehold") return mockHousehold;
    if (query === "getMonthlyTotal") {
      return { totalPence: 4500, totalPounds: 45, sessionCount: 1 };
    }
    return [];
  },
}));

jest.mock("@clerk/expo", () => ({ useUser: () => ({ user: null }) }));
jest.mock("expo-router", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("@react-navigation/bottom-tabs", () => ({ useBottomTabBarHeight: () => 80 }));
jest.mock("react-native-safe-area-context", () => {
  const { View } = jest.requireActual("react-native");
  return {
    SafeAreaView: View,
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});
jest.mock("react-native-reanimated", () => {
  const { ScrollView } = jest.requireActual("react-native");
  return { __esModule: true, default: { ScrollView } };
});
jest.mock("@/components/navigation/CollapsibleTabHeader", () => ({
  CollapsibleTabHeader: () => null,
  TabLargeTitle: () => null,
  useCollapsibleHeader: () => ({ onScroll: undefined, scrollY: { value: 0 } }),
}));
jest.mock("@/components/analytics", () => ({
  MonthOverMonthComparison: () => null,
  ReceiptImageViewer: () => null,
  SessionHistoryCard: () => null,
  SpendingChart: () => null,
}));
jest.mock("@/components/analytics/EmptyState", () => ({ AnalyticsEmptyState: () => null }));
jest.mock("@/components/analytics/MonthlyBudgetPrompt", () => ({
  MonthlyBudgetPrompt: () => null,
}));
jest.mock("@/components/analytics/TotalDisplay", () => ({
  TotalDisplay: ({ month }: { month?: unknown }) => {
    mockTotalMonth = month;
    return null;
  },
}));
jest.mock("@/components/ui", () => ({ EmptyStateCard: () => null, UserAvatar: () => null }));
jest.mock("lucide-react-native", () => ({ ReceiptText: () => null }));

const LOS_ANGELES = {
  marketCountryCode: "US",
  currencyCode: "USD",
  locale: "en-US",
  planningTimeZone: "America/Los_Angeles",
};

let renderer: ReactTestRenderer | undefined;

function renderSpendingTab(household: Record<string, unknown>) {
  mockHousehold = { _id: "h1", ...household };
  act(() => {
    renderer = TestRenderer.create(
      <HouseholdMarketContext.Provider value={buildHouseholdMarketValue(household)}>
        <AnalyticsScreen />
      </HouseholdMarketContext.Provider>,
    );
  });
}

afterEach(() => {
  act(() => renderer?.unmount());
  renderer = undefined;
  mockQueryArgs.clear();
  mockTotalMonth = undefined;
  jest.useRealTimers();
});

describe("the Spending tab's month", () => {
  it("asks for the household's month, not the phone's", () => {
    // 05:00 UTC on 1 March 2027 is 21:00 on 28 February in Los Angeles.
    jest.useFakeTimers({ now: Date.parse("2027-03-01T05:00:00Z") });
    renderSpendingTab(LOS_ANGELES);

    const february = { householdId: "h1", year: 2027, month: 1 };
    expect(mockQueryArgs.get("getMonthlyTotal")).toEqual(february);
    expect(mockQueryArgs.get("getMonthlySpendingHistory")).toEqual(february);
  });

  it("tells the total which month it shows", () => {
    jest.useFakeTimers({ now: Date.parse("2027-03-01T05:00:00Z") });
    renderSpendingTab(LOS_ANGELES);
    expect(mockTotalMonth).toEqual({ year: 2027, month: 1 });
  });

  it("asks a UK household for London's month", () => {
    // 00:30 on 1 April 2026 in London (BST), still 31 March in UTC.
    jest.useFakeTimers({ now: Date.parse("2026-03-31T23:30:00Z") });
    renderSpendingTab({});

    const april = { householdId: "h1", year: 2026, month: 3 };
    expect(mockQueryArgs.get("getMonthlyTotal")).toEqual(april);
    expect(mockQueryArgs.get("getMonthlySpendingHistory")).toEqual(april);
  });
});
