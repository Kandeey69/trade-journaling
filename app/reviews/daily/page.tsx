import { ReviewPage } from "@/features/reviews/review-page";
import { getJournalEntries } from "@/lib/data/journal-entries";

export default async function DailyReviewRoute() {
  const trades = await getJournalEntries();
  return <ReviewPage type="daily" trades={trades} reviews={[]} />;
}
