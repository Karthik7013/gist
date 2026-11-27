import { supabase } from "@/lib/supabase";
import type { Summary } from "@/lib/types";
import SummaryCard from "@/components/SummaryCard";

// Rebuild the feed at most every 5 minutes
export const revalidate = 300;

export default async function Home() {
  const { data, error } = await supabase
    .from("summaries")
    .select("id, slug, title, hook, image_url, category:categories(name, slug)")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(24)
    .returns<Summary[]>();

  if (error) {
    return <p className="text-muted">Could not load the feed: {error.message}</p>;
  }

  const summaries: Summary[] = data ?? [];

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold">Learn something new in 2 minutes</h1>
      <p className="mt-2 text-muted">Short summaries from open sources, with the sources shown.</p>

      {summaries.length === 0 ? (
        <p className="mt-10 text-muted">No summaries yet. Run the batch job or add rows to the summaries table.</p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {summaries.map((s) => (
            <SummaryCard key={s.id} summary={s} />
          ))}
        </div>
      )}
    </div>
  );
}
