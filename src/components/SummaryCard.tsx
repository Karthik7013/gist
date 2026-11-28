import Link from "next/link";
import type { Summary } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function SummaryCard({ summary }: { summary: Summary }) {
  return (
    <Link href={`/summary/${summary.slug}`} className="group block">
      <Card className="h-full gap-3 overflow-hidden py-5 transition-colors group-hover:border-primary">
        {summary.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={summary.image_url} alt="" className="-mt-5 h-40 w-full object-cover" />
        )}
        <CardHeader>
          {summary.category && <Badge variant="secondary">{summary.category.name}</Badge>}
          <CardTitle className="mt-1 font-serif text-xl leading-snug">{summary.title}</CardTitle>
          <CardDescription>{summary.hook}</CardDescription>
        </CardHeader>
      </Card>
    </Link>
  );
}
