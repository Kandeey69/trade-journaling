import { ReviewPage } from "@/features/reviews/review-page";
import { getJournalEntries } from "@/lib/data/journal-entries";

export default async function WeeklyReviewRoute() {
  const trades = await getJournalEntries();
  return <ReviewPage type="weekly" trades={trades} reviews={[]} />;
}
