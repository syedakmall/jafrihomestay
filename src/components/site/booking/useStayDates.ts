import { useMemo, useState } from "react";
import { MAX_NIGHTS } from "@/src/lib/bookings";
import { addDays, startOfToday, toISODate } from "@/src/lib/dates";

export function useStayDates(unavailableDates: string[], initialCheckIn?: Date) {
  const [from, setFrom] = useState<Date | undefined>(initialCheckIn);
  const [to, setTo] = useState<Date | undefined>();
  const [taken, setTaken] = useState(unavailableDates);
  const [today] = useState(startOfToday);
  const takenSet = useMemo(() => new Set(taken), [taken]);

  const picking: "in" | "out" = from && !to ? "out" : "in";

  const latestCheckOut = useMemo(() => {
    if (!from) return null;
    for (let i = 1; i <= MAX_NIGHTS; i++) {
      const day = addDays(from, i);
      if (takenSet.has(toISODate(day))) return day;
    }
    return addDays(from, MAX_NIGHTS);
  }, [from, takenSet]);

  const isDisabled = (day: Date) => {
    if (day < today) return true;
    if (picking === "out" && from && latestCheckOut && day > from) return day > latestCheckOut;
    return takenSet.has(toISODate(day));
  };

  const isTaken = (day: Date) => takenSet.has(toISODate(day)) && day >= today;

  const select = (day: Date): "in" | "out" => {
    if (picking === "in" || !from || day <= from) {
      setFrom(day);
      setTo(undefined);
      return "in";
    }
    setTo(day);
    return "out";
  };

  const clear = () => {
    setFrom(undefined);
    setTo(undefined);
  };

  const hold = (nights: string[]) => setTaken((prev) => [...prev, ...nights]);

  return { from, to, today, picking, isDisabled, isTaken, select, clear, hold };
}
