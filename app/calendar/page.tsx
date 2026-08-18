import { CalendarPage } from "@/features/calendar/calendar-page";
import { getJournalEntries } from "@/lib/data/journal-entries";

export default async function CalendarRoute() {
  const trades = await getJournalEntries();
  return <CalendarPage trades={trades} />;
}
