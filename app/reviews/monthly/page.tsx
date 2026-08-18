import { ReviewPage } from "@/features/reviews/review-page";
import { getJournalEntries } from "@/lib/data/journal-entries";

export default async function MonthlyReviewRoute() {
  const trades = await getJournalEntries();
  return <ReviewPage type="monthly" trades={trades} reviews={[]} />;
}
