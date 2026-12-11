import { Text } from "react-native";

/**
 * Names the items an offline replay saved without a price that was typed in
 * another currency. It clears once those items are edited, removed or priced.
 */
export function PriceCurrencyNotice({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <Text accessibilityRole="alert" className="mt-3 text-sm leading-5 text-red-700">
      {message}
    </Text>
  );
}
