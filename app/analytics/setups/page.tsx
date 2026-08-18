import { SegmentPage } from "@/features/analytics/segment-page";
import { getJournalEntries } from "@/lib/data/journal-entries";
import { getSetups } from "@/lib/data/setups";

export default async function SetupAnalyticsRoute() {
  const [trades, setups] = await Promise.all([getJournalEntries(), getSetups()]);
  return <SegmentPage title="Setup Analytics" description="Compare how each setup performs during forward testing." segment="setups" trades={trades} setups={setups} />;
}
