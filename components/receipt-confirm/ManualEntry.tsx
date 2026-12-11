import { AmountInput, Button } from "@/components/ui";
import { CurrencyIcon } from "@/components/ui/CurrencyIcon";
import { minorUnitsToInput, parseMoneyInput } from "@/lib/formatters";
import { MARKETS } from "@/lib/markets";
import { themeColors } from "@/lib/theme";
import { useHouseholdMarket } from "@/lib/useHouseholdMarket";
import { Text, type TextInput, View } from "react-native";
import { EntranceFade } from "@/components/ui/EntranceFade";
import { RECEIPT_STATE_ENTER } from "./receiptStateMotion";

interface ManualEntryProps {
  inputRef: React.RefObject<TextInput | null>;
  /** Current manual amount input value */
  manualAmount: string;
  /** Handler for submitting the manual amount */
  handleManualSubmit: () => void;
  /** Setter for updating the manual amount input value */
  setManualAmount: (value: string) => void;
  handleSkip: () => void;
  errorMessage?: string;
  /** A neutral note above the form, such as why the receipt wasn't read */
  notice?: string;
}

export const ManualEntry = (props: ManualEntryProps) => {
  const {
    inputRef,
    handleManualSubmit,
    handleSkip,
    manualAmount,
    setManualAmount,
    errorMessage,
    notice,
  } = props;
  const market = useHouseholdMarket();
  const { currencyUnits, taxAddedAtRegister } =
    MARKETS[market.marketCountryCode];
  const { major, minor } = currencyUnits;

  return (
    <EntranceFade entering={RECEIPT_STATE_ENTER} className="w-full items-center">
      <View className="mb-5 h-16 w-16 items-center justify-center rounded-2xl bg-coral-soft">
        <CurrencyIcon
          size={29}
          color={themeColors.coral}
          strokeWidth={2}
        />
      </View>

      <Text className="text-center text-3xl font-heading tracking-tight text-ink">
        {taxAddedAtRegister
          ? "Enter the total you paid, including tax"
          : "Enter what you spent"}
      </Text>

      {notice ? (
        <Text className="mt-3 max-w-sm text-center text-[17px] leading-6 text-ink">
          {notice}
        </Text>
      ) : null}

      <Text className="mb-8 mt-3 max-w-sm text-center text-[17px] leading-6 text-ink-secondary">
        Add the shop total now. Store and payment details come next.
      </Text>

      <AmountInput
        ref={inputRef}
        label="Shop total"
        value={manualAmount}
        onChangeText={setManualAmount}
        error={errorMessage}
        presentation="prominent"
        placeholder={minorUnitsToInput(0, market)}
        returnKeyType="done"
        onSubmitEditing={handleManualSubmit}
        accessibilityLabel="Enter total amount"
        accessibilityHint={`Enter the amount in ${major} and ${minor}`}
        containerClassName="mb-0 w-full"
      />

      <Button
        variant="primary"
        size="lg"
        onPress={handleManualSubmit}
        className="mt-6 w-full"
        disabled={(parseMoneyInput(manualAmount, market) ?? 0) <= 0}
        accessibilityLabel="Continue with this total"
      >
        Continue
      </Button>

      <Button
        variant="ghost"
        size="md"
        onPress={handleSkip}
        className="mt-4"
        accessibilityLabel="Finish without adding a total"
      >
        Skip for now
      </Button>
    </EntranceFade>
  );
};
