import React from "react";
import TestRenderer, { act, type ReactTestRenderer } from "react-test-renderer";

import RestockSetupScreen from "../app/restock-setup";

jest.mock("react-native-reanimated", () => {
  const React = jest.requireActual("react");
  const { View } = jest.requireActual("react-native");
  const transition: Record<string, () => unknown> = {};
  transition.duration = () => transition;
  transition.easing = () => transition;
  transition.withInitialValues = () => transition;

  return {
    __esModule: true,
    default: {
      View,
      createAnimatedComponent: (Component: unknown) => Component,
    },
    cubicBezier: () => jest.fn(),
    Easing: { bezier: () => jest.fn() },
    FadeIn: transition,
    FadeInLeft: transition,
    FadeInRight: transition,
    ZoomIn: transition,
    useAnimatedStyle: (factory: () => unknown) => factory(),
    useReducedMotion: () => false,
    useSharedValue: (initialValue: unknown) => {
      const value = React.useRef(initialValue);
      return React.useMemo(
        () => ({
          get: () => value.current,
          set: (nextValue: unknown) => {
            value.current = nextValue;
          },
        }),
        [value],
      );
    },
    withTiming: (value: unknown) => value,
  };
});

const mockCompleteSetup = jest.fn();
const mockUpdatePreferences = jest.fn();
const mockAnalytics = { setConsent: jest.fn(), track: jest.fn() };
const mockUsHousehold = {
  _id: "household_1",
  marketCountryCode: "US",
  currencyCode: "USD",
  locale: "en-US",
  planningTimeZone: "America/Phoenix",
};
let mockCalendars: { timeZone: string | null }[] = [];

jest.mock("@/convex/_generated/api", () => ({
  api: {
    households: { getCurrentHousehold: "getCurrentHousehold" },
    lists: { getByHousehold: "getLists", create: "createList" },
    restocks: {
      getActivationSuggestions: "getActivationSuggestions",
      completeSetup: "completeSetup",
    },
    notifications: { updatePreferences: "updatePreferences" },
  },
}));

jest.mock("convex/react", () => ({
  useQuery: (query: string) => {
    if (query === "getCurrentHousehold") return mockUsHousehold;
    if (query === "getLists") {
      return [{ _id: "list_1", name: "Weekly shop", totalItems: 3 }];
    }
    if (query === "getActivationSuggestions") return [];
    return undefined;
  },
  useMutation: (mutation: string) => {
    if (mutation === "completeSetup") return mockCompleteSetup;
    if (mutation === "updatePreferences") return mockUpdatePreferences;
    return jest.fn();
  },
}));

jest.mock("@/components/ui", () => {
  const React = jest.requireActual("react");
  const { Pressable, Text, View } = jest.requireActual("react-native");
  return {
    Button: ({
      children,
      ...props
    }: {
      children?: React.ReactNode;
      [prop: string]: unknown;
    }) => (
      <Pressable {...props}>
        {typeof children === "string" ? <Text>{children}</Text> : children}
      </Pressable>
    ),
    GlassSegmentedControl: () => <View />,
    ProgressBar: () => <View />,
  };
});

jest.mock("@/lib/AnalyticsContext", () => ({
  useAnalytics: () => mockAnalytics,
}));

jest.mock("expo-localization", () => ({
  getCalendars: () => mockCalendars,
}));

jest.mock("expo-router", () => ({
  useRouter: () => ({ replace: jest.fn() }),
}));

jest.mock("react-native-safe-area-context", () => {
  const React = jest.requireActual("react");
  const { View } = jest.requireActual("react-native");
  return {
    SafeAreaView: ({
      children,
      ...props
    }: {
      children?: React.ReactNode;
      [prop: string]: unknown;
    }) => <View {...props}>{children}</View>,
    useSafeAreaInsets: () => ({ top: 59, right: 0, bottom: 34, left: 0 }),
  };
});

jest.mock("lucide-react-native", () => {
  const React = jest.requireActual("react");
  const { View } = jest.requireActual("react-native");
  const Icon = () => <View />;
  return {
    Bell: Icon,
    Check: Icon,
    ChevronLeft: Icon,
    Minus: Icon,
    Plus: Icon,
    ShieldCheck: Icon,
  };
});

// Each test drives its own renderer. A test that times out keeps running,
// and with one shared renderer it pressed buttons on the next test's screen.
const mountedRenderers: ReactTestRenderer[] = [];

async function renderScreen() {
  let renderer!: ReactTestRenderer;
  await act(async () => {
    renderer = TestRenderer.create(<RestockSetupScreen />);
  });
  mountedRenderers.push(renderer);
  return renderer;
}

async function finishSetup() {
  const renderer = await renderScreen();
  for (let step = 0; step < 3; step += 1) {
    const next = renderer.root.findByProps({
      accessibilityLabel: "Continue setup",
    });
    await act(async () => {
      (next.props.onPress as () => void)();
    });
  }
  const build = renderer.root.findByProps({
    accessibilityLabel: "Build my grocery plan",
  });
  await act(async () => {
    await (build.props.onPress as () => Promise<void>)();
  });
}

describe("RestockSetupScreen market", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCompleteSetup.mockResolvedValue({ success: true });
    mockUpdatePreferences.mockResolvedValue({ success: true });
  });

  afterEach(() => {
    act(() => {
      for (const renderer of mountedRenderers.splice(0)) renderer.unmount();
    });
  });

  it("uses a U.S. household's zone when the iPhone reports none", async () => {
    mockCalendars = [{ timeZone: null }];

    await finishSetup();

    expect(mockCompleteSetup).toHaveBeenCalledWith(
      expect.objectContaining({ planningTimeZone: "America/Phoenix" }),
    );
    expect(mockUpdatePreferences).toHaveBeenCalledWith({
      notificationTimeZone: "America/Phoenix",
    });
  });

  it("keeps the activating iPhone's own zone for its reminders", async () => {
    mockCalendars = [{ timeZone: "America/Denver" }];

    await finishSetup();

    expect(mockUpdatePreferences).toHaveBeenCalledWith({
      notificationTimeZone: "America/Denver",
    });
  });

  it("tracks activation with the household's market", async () => {
    mockCalendars = [{ timeZone: "America/Phoenix" }];

    await renderScreen();

    expect(mockAnalytics.track).toHaveBeenCalledWith(
      "activation started",
      expect.objectContaining({ household_id: "household_1", market: "US" }),
    );
  });
});
