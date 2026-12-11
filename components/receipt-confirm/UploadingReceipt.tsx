import { themeColors } from "@/lib/theme";
import { ActivityIndicator, Image, Text, View } from "react-native";
import { EntranceFade } from "@/components/ui/EntranceFade";
import { RECEIPT_STATE_ENTER } from "./receiptStateMotion";

interface UploadingReceiptProps {
  /** URI of the receipt photo to display */
  photoUri?: string;
}

export const UploadingReceipt = ({ photoUri }: UploadingReceiptProps) => {
  return (
    <EntranceFade entering={RECEIPT_STATE_ENTER} className="items-center">
      {photoUri && (
        <View className="mb-8 h-32 w-32 overflow-hidden rounded-2xl border border-separator bg-surface">
          <Image
            source={{ uri: photoUri }}
            style={{ width: "100%", height: "100%" }}
            resizeMode="cover"
          />
        </View>
      )}

      <ActivityIndicator
        size="large"
        color={themeColors.coral}
        accessibilityLabel="Uploading receipt"
      />

      <Text className="mt-6 text-center text-[17px] leading-6 text-ink-secondary">
        Uploading your receipt…
      </Text>
    </EntranceFade>
  );
};
