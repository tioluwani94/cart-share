import React from "react";
import type { TextInput } from "react-native";
import TestRenderer, { act, type ReactTestRenderer } from "react-test-renderer";

import type { Id } from "@/convex/_generated/dataModel";
import { SessionHistoryCard } from "@/components/analytics/SessionHistoryCard";
import { FinishShopSheet } from "@/components/lists/FinishShopSheet";
import { OcrError } from "@/components/receipt-confirm/OcrError";
import { UploadError } from "@/components/receipt-confirm/UploadError";

// Each icon renders as a view named after it, so tests can tell icons apart.
jest.mock("lucide-react-native", () => {
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  return new Proxy(
    {},
    {
      get: (_target, name) =>
        name === "__esModule" ? true : () => <View testID={`icon-${String(name)}`} />,
    },
  );
});

jest.mock("@/components/ui", () => {
  const { Pressable, Text, View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    Button: ({ children, onPress }: { children: React.ReactNode; onPress?: () => void }) => (
      <Pressable onPress={onPress}>
        <Text>{children}</Text>
      </Pressable>
    ),
    GlassBottomSheet: View,
    GlassBottomSheetScrollView: View,
    GlassSheetHeader: View,
  };
});

jest.mock("react-native-reanimated", () => {
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  return { __esModule: true, default: { View } };
});

jest.mock("@/components/receipt-confirm/receiptStateMotion", () => ({
  RECEIPT_STATE_ENTER: undefined,
}));

jest.mock("expo-router", () => ({ useRouter: () => ({ push: jest.fn() }) }));

jest.mock("expo-haptics", () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: "light" },
}));

const places: [string, React.ReactElement][] = [
  [
    "Skip for now, when finishing a shop",
    <FinishShopSheet
      key="finish"
      listId={"list_1" as Id<"lists">}
      completedCount={2}
      totalCount={3}
      canFinish
      canScanReceipt
      isFinishing={false}
      finishUnavailableMessage={null}
      finishError={null}
      onClose={jest.fn()}
      onFinishWithoutReceipt={jest.fn(async () => {})}
    />,
  ],
  [
    "the screen for a receipt that couldn't be read",
    <OcrError
      key="ocr"
      inputRef={React.createRef<TextInput>()}
      setScreenState={jest.fn()}
      handleRetake={jest.fn()}
      handleSkip={jest.fn()}
    />,
  ],
  [
    "the screen for a receipt that couldn't be uploaded",
    <UploadError key="upload" handleTryAgain={jest.fn()} handleSkip={jest.fn()} />,
  ],
  [
    "a past trip saved without a receipt photo",
    <SessionHistoryCard
      key="trip"
      sessionId={"session_1" as Id<"shoppingSessions">}
      amount={4849}
      storeName="Tesco"
      sessionDate={Date.parse("2026-12-05T11:00:00Z")}
      onPress={jest.fn()}
    />,
  ],
];

let renderer: ReactTestRenderer | undefined;

afterEach(() => {
  act(() => renderer?.unmount());
  renderer = undefined;
});

describe("receipt icons", () => {
  // lucide's Receipt draws a dollar sign; ReceiptText draws lines of text.
  it.each(places)("%s shows a receipt without a currency sign", (_place, element) => {
    act(() => {
      renderer = TestRenderer.create(element);
    });

    expect(renderer!.root.findAllByProps({ testID: "icon-Receipt" })).toHaveLength(0);
    expect(renderer!.root.findByProps({ testID: "icon-ReceiptText" })).toBeDefined();
  });
});
