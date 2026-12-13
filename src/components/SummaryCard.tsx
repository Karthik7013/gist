import Link from "next/link";
import Image from "next/image";
import type { Summary } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function SummaryCard({ summary }: { summary: Summary }) {
  return (
    <Link href={`/summary/${summary.slug}`} className="group block">
      <Card className="h-full gap-3 overflow-hidden py-5 transition-colors group-hover:border-primary">
        {summary.image_url && (
          <div className="-mt-5 relative h-40 w-full">
            <Image
              src={summary.image_url}
              alt=""
              fill
              sizes="(min-width: 640px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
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
