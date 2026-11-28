import { supabase } from "@/lib/supabase";
import type { Summary } from "@/lib/types";
import SummaryCard from "@/components/SummaryCard";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";

// Rebuild the feed at most every 5 minutes
export const revalidate = 300;

const PAGE_SIZE = 12;

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const pageNum = Math.max(1, parseInt(page ?? "1", 10));
  const from = (pageNum - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const { data, error } = await supabase
    .from("summaries")
    .select("id, slug, title, hook, image_url, category:categories(name, slug)")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .range(from, to)
    .returns<Summary[]>();

  if (error) {
    return <p className="text-muted-foreground">Could not load the feed: {error.message}</p>;
  }

  const summaries: Summary[] = data ?? [];
  const hasMore = summaries.length === PAGE_SIZE;
  const nextPage = pageNum + 1;

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold">Learn something new in 2 minutes</h1>
      <p className="mt-2 text-muted-foreground">Short summaries from open sources, with the sources shown.</p>

      {summaries.length === 0 ? (
        <Card className="mt-8 py-8">
          <CardContent className="text-center text-muted-foreground">
            No summaries yet. Run the batch job or add rows to the summaries table.
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {summaries.map((s) => (
              <SummaryCard key={s.id} summary={s} />
            ))}
          </div>
          {hasMore && (
            <div className="mt-8 text-center">
              <Link href={`/?page=${nextPage}`}>
                <Button variant="outline" size="lg">
                  Load more
                </Button>
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
