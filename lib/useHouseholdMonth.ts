import { useEffect, useState } from "react";
import { AppState } from "react-native";
import {
  getMonthRangeInTimeZone,
  getYearMonthInTimeZone,
  type YearMonth,
} from "./householdCalendar";
import { useHouseholdMarket } from "./useHouseholdMarket";

const DAY_MS = 24 * 60 * 60 * 1000;
const RETRY_MS = 60 * 1000;

interface ZoneMonth {
  timeZone: string;
  month: YearMonth;
}

/**
 * The household's current month in its own zone, for the spending queries.
 * It moves on when the next month starts there and is checked again when the
 * app returns to the foreground. The value only changes with the month.
 */
export function useHouseholdMonth(): YearMonth {
  const { planningTimeZone } = useHouseholdMarket();
  const [current, setCurrent] = useState<ZoneMonth>(() => ({
    timeZone: planningTimeZone,
    month: getYearMonthInTimeZone(Date.now(), planningTimeZone),
  }));

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      const now = Date.now();
      const month = getYearMonthInTimeZone(now, planningTimeZone);
      setCurrent((previous) =>
        previous.timeZone === planningTimeZone &&
        previous.month.year === month.year &&
        previous.month.month === month.month
          ? previous
          : { timeZone: planningTimeZone, month },
      );
      // Just after the next month starts; at most a day, so a long month
      // never overflows a timer. An end that is unknown or already past
      // can't be right, so check again in a minute rather than at once.
      const wait =
        getMonthRangeInTimeZone(month.year, month.month, planningTimeZone)
          .endExclusive - now;
      clearTimeout(timer);
      timer = setTimeout(
        refresh,
        wait > 0 ? Math.min(wait + 1000, DAY_MS) : RETRY_MS,
      );
    };

    refresh();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [planningTimeZone]);

  // Until the effect catches up, a newly loaded zone still gets its own month.
  return current.timeZone === planningTimeZone
    ? current.month
    : getYearMonthInTimeZone(Date.now(), planningTimeZone);
}
