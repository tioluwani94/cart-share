import React from "react";
import TestRenderer, { act, type ReactTestRenderer } from "react-test-renderer";
import ShopScreen from "../app/(tabs)/shop";

const mockAnalytics = { track: jest.fn() };
const mockSetStringAsync = jest.fn();
const mockShoppingList = {
  items: [{ _id: "milk", name: "Milk", isCompleted: false }],
  isFromCache: false,
  isLoading: false,
  addItem: jest.fn(),
  toggleComplete: jest.fn(),
  removeItem: jest.fn(),
  updateItem: jest.fn(),
  isPendingSync: () => false,
  showSyncStatus: false,
  isOnline: true,
  queueLength: 0,
  isProcessing: false,
  hasSyncError: false,
  hasQueuedCompletion: false,
  retrySync: jest.fn(),
  completeShop: jest.fn(),
  completedCount: 0,
  totalItems: 1,
  plannedTotalPence: 0,
  priceNotice: null,
};

jest.mock("expo-router", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  useFocusEffect: () => {},
}));
jest.mock("expo-clipboard", () => ({
  setStringAsync: (text: string) => mockSetStringAsync(text),
}));
jest.mock("@clerk/expo", () => ({ useUser: () => ({ user: { id: "user" } }) }));
jest.mock("@react-navigation/bottom-tabs", () => ({
  useBottomTabBarHeight: () => 60,
}));
jest.mock("@/lib/AnalyticsContext", () => ({
  useAnalytics: () => mockAnalytics,
}));
jest.mock("@/lib/useCachedQuery", () => ({
  useCachedHousehold: () => ({ data: { _id: "house" } }),
}));
jest.mock("@/lib/useCachedRestockReview", () => ({
  useCachedRestockReview: () => ({
    data: {
      household: {
        locale: "en-GB",
        planningTimeZone: "Europe/London",
        preferredShoppingMode: "online",
      },
      activeList: { _id: "list", name: "Weekly shop", shoppingMode: "online" },
    },
  }),
}));
jest.mock("@/lib/useShoppingList", () => ({
  useShoppingList: () => mockShoppingList,
}));
jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: jest.requireActual("react-native").View,
  useSafeAreaInsets: () => ({ top: 20, bottom: 0, left: 0, right: 0 }),
}));
jest.mock("react-native-reanimated", () => {
  const { ScrollView, View } = jest.requireActual("react-native");
  return {
    __esModule: true,
    default: {
      createAnimatedComponent: (component: unknown) => component,
      ScrollView,
      View,
    },
  };
});
jest.mock("@shopify/flash-list", () => {
  const { View } = jest.requireActual("react-native");
  return {
    FlashList: ({
      ListHeaderComponent,
    }: {
      ListHeaderComponent?: React.ReactNode;
    }) => <View>{ListHeaderComponent}</View>,
  };
});
jest.mock("lucide-react-native", () => ({
  Check: () => null,
  CloudOff: () => null,
  Copy: () => null,
  Share2: () => null,
}));
jest.mock("@/components/navigation/CollapsibleTabHeader", () => {
  const { View } = jest.requireActual("react-native");
  return {
    CollapsibleTabHeader: () => null,
    CollapsingLargeTitleRegion: ({ children }: { children?: React.ReactNode }) => (
      <View>{children}</View>
    ),
    useCollapsibleHeader: () => ({ onScroll: jest.fn(), scrollY: 0 }),
  };
});
jest.mock("@/components/navigation/TabBarChromeContext", () => ({
  useTabBarChrome: () => ({ setFooterAccessory: jest.fn() }),
}));
jest.mock("@/components/ui", () => {
  const { View } = jest.requireActual("react-native");
  return {
    Button: (props: object) => <View {...props} />,
    EmptyStateCard: () => null,
    ProgressBar: () => null,
    useToast: () => ({ showToast: jest.fn() }),
  };
});
jest.mock("@/components/lists", () => {
  const { forwardRef } = jest.requireActual("react");
  return {
    AddItemInput: () => null,
    EditItemSheet: forwardRef(() => null),
    ListItem: () => null,
  };
});
jest.mock("@/components/lists/FinishShopSheet", () => {
  const { forwardRef } = jest.requireActual("react");
  return { FinishShopSheet: forwardRef(() => null) };
});
jest.mock("@/components/lists/ShoppingListSummary", () => ({
  ShoppingListSummary: () => null,
}));
jest.mock("@/components/lists/PriceCurrencyNotice", () => ({
  PriceCurrencyNotice: () => null,
}));

describe("Shop list handoff", () => {
  let tree: ReactTestRenderer;
  beforeEach(() => {
    jest.clearAllMocks();
    mockSetStringAsync.mockRejectedValue(new Error("Clipboard unavailable"));
    jest.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    act(() => tree?.unmount());
    jest.restoreAllMocks();
  });

  it("shows a handoff that couldn't be prepared in alert red that's legible on its card", async () => {
    act(() => {
      tree = TestRenderer.create(<ShopScreen />);
    });
    const copy = tree.root.findByProps({
      accessibilityLabel: "Copy the remaining shopping list",
    });
    await act(async () => (copy.props.onPress as () => Promise<void>)());

    expect(mockSetStringAsync).toHaveBeenCalledWith(
      expect.stringContaining("• Milk"),
    );
    const notice = tree.root.findByProps({
      children: "We couldn't prepare the handoff. Please try again.",
    });
    expect(notice.props.className).toContain("text-red-700");
    expect(notice.props.className).not.toContain("text-red-600");
  });
});
