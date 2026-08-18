import { ExecutionPage } from "@/features/analytics/execution-page";
import { getJournalEntries } from "@/lib/data/journal-entries";

export default async function ExecutionRoute() {
  const trades = await getJournalEntries();
  return <ExecutionPage trades={trades} />;
}
