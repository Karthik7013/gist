import Link from "next/link";
import type { Summary } from "@/lib/types";

export default function SummaryCard({ summary }: { summary: Summary }) {
  return (
    <Link
      href={`/summary/${summary.slug}`}
      className="block overflow-hidden rounded-xl border border-line bg-card transition hover:border-accent"
    >
      {summary.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={summary.image_url} alt="" className="h-40 w-full object-cover" />
      )}
      <div className="p-4">
        {summary.category && <p className="text-xs font-medium text-accent">{summary.category.name}</p>}
        <h2 className="mt-1 font-serif text-xl font-bold leading-snug">{summary.title}</h2>
        <p className="mt-2 text-sm text-muted">{summary.hook}</p>
      </div>
    </Link>
  );
}
