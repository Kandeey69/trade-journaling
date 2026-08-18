import { SegmentPage } from "@/features/analytics/segment-page";
import { getJournalEntries } from "@/lib/data/journal-entries";
import { getSetups } from "@/lib/data/setups";

export default async function PsychologyAnalyticsRoute() {
  const [trades, setups] = await Promise.all([getJournalEntries(), getSetups()]);
  return <SegmentPage title="Psychology Analytics" description="Measure performance by emotional and cognitive state without overcomplicating the first version." segment="psychology" trades={trades} setups={setups} />;
}
