import { useHouseholdMarket } from "@/lib/useHouseholdMarket";
import {
  DollarSign,
  Euro,
  PoundSterling,
  type LucideProps,
} from "lucide-react-native";

/** The household currency's sign: a pound, euro or dollar sign. */
export function CurrencyIcon(props: LucideProps) {
  const { currencyCode } = useHouseholdMarket();
  if (currencyCode === "GBP") return <PoundSterling {...props} />;
  if (currencyCode === "EUR") return <Euro {...props} />;
  return <DollarSign {...props} />;
}
