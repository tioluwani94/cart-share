import { cn } from "@/lib/cn";
import {
  currencySymbol,
  formatMoneyInput,
  switchMoneyInputDecimalMark,
} from "@/lib/formatters";
import { useHouseholdMarket } from "@/lib/useHouseholdMarket";
import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  type ComponentProps,
} from "react";
import { Text, TextInput, type TextStyle } from "react-native";
import { Input } from "./Input";

export type AmountInputPresentation = "field" | "prominent";

export type AmountInputProps = Omit<
  ComponentProps<typeof Input>,
  "frameClassName" | "leadingAccessory" | "onChangeText"
> & {
  /** Overrides the household currency's symbol. */
  currencySymbol?: string;
  onChangeText: (formattedValue: string) => void;
  presentation?: AmountInputPresentation;
};

const amountInputStyle: TextStyle = {
  fontVariant: ["tabular-nums"],
};

const prominentInputStyle: TextStyle = {
  minHeight: 80,
  fontSize: 30,
  fontWeight: "700",
  lineHeight: 36,
};

/**
 * The single controlled currency field used throughout the app.
 * It owns grouping, the visible currency prefix and the decimal keyboard,
 * using the household currency and this iPhone's decimal mark.
 */
export const AmountInput = forwardRef<TextInput, AmountInputProps>(
  function AmountInput(
    {
      className,
      currencySymbol: symbolOverride,
      editable = true,
      keyboardType = "decimal-pad",
      maxLength = 16,
      onChangeText,
      presentation = "field",
      style,
      value,
      ...props
    },
    ref,
  ) {
    const market = useHouseholdMarket();
    const symbol = symbolOverride ?? currencySymbol(market.currencyCode);
    const handleChangeText = useCallback(
      (nextValue: string) => onChangeText(formatMoneyInput(nextValue, market)),
      [market, onChangeText],
    );

    // The screen holds the text as typed. If the iPhone's number format
    // changes while it is open, rewrite that text for the new decimal mark;
    // read with the new mark, "12.50" would become 1250.
    const typedDecimalMark = useRef(market.decimalSeparator);
    useEffect(() => {
      const previous = typedDecimalMark.current;
      if (previous === market.decimalSeparator) return;
      typedDecimalMark.current = market.decimalSeparator;
      if (!value) return;
      onChangeText(
        formatMoneyInput(
          switchMoneyInputDecimalMark(value, previous, market.decimalSeparator),
          market,
        ),
      );
    }, [market, onChangeText, value]);
    const isProminent = presentation === "prominent";

    return (
      <Input
        ref={ref}
        {...props}
        value={value === undefined ? undefined : formatMoneyInput(value, market)}
        onChangeText={handleChangeText}
        keyboardType={keyboardType}
        maxLength={maxLength}
        editable={editable}
        frameClassName={isProminent ? "px-5" : "px-4"}
        leadingAccessory={
          <Text
            accessible={false}
            className={cn(
              "mr-2 font-semibold",
              isProminent
                ? "text-3xl font-heading text-ink-secondary"
                : "text-[17px] leading-[22px] text-ink-secondary",
              !editable && "text-muted",
            )}
          >
            {symbol}
          </Text>
        }
        className={cn(
          "px-0",
          isProminent ? "py-0" : "py-4",
          className,
        )}
        style={
          isProminent
            ? [amountInputStyle, prominentInputStyle, style]
            : [amountInputStyle, style]
        }
      />
    );
  },
);
