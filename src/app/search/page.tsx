import { supabase } from "@/lib/supabase";
import type { Summary } from "@/lib/types";
import SummaryCard from "@/components/SummaryCard";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Search" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();

  if (!query) {
    return <p className="text-muted-foreground">Type a topic in the search box.</p>;
  }

  // search_summaries returns full summary rows; we only use the fields in the Summary type.
  // Category is not joined here, so cards from search show no category tag for now.
  const { data, error } = await supabase.rpc("search_summaries", { q: query, lim: 20 });

  if (error) {
    return <p className="text-muted-foreground">Search failed: {error.message}</p>;
  }

  const results = (data ?? []) as Summary[];

  if (results.length === 0) {
    // No match: queue the term so the next daily batch can generate it.
    // TODO: live generation with daily caps (see README roadmap).
    const { error: requestError } = await supabase.rpc("request_topic", { p_term: query });
    if (requestError) throw requestError;
    return (
      <div>
        <h1 className="font-serif text-2xl font-bold">No summary for &ldquo;{query}&rdquo; yet</h1>
        <Card className="mt-6 py-6">
          <CardContent className="text-muted-foreground">
            This topic is queued. Check back soon.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-serif text-2xl font-bold">Results for &ldquo;{query}&rdquo;</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {results.map((s) => (
          <SummaryCard key={s.id} summary={s} />
        ))}
      </div>
    </div>
  );
}
