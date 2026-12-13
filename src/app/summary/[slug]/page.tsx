import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import type { SummaryFull } from "@/lib/types";
import CreditBox from "@/components/CreditBox";
import { Badge } from "@/components/ui/badge";

export const revalidate = 3600;

const getSummary = cache(async (slug: string) => {
  const { data, error } = await supabase
    .from("summaries")
    .select("id, slug, title, hook, body, key_points, image_url, image_credit, source_title, source_url, license, author, category:categories(name, slug)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle<SummaryFull>();
  if (error) throw error;
  return data;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const s = await getSummary(slug);
  if (!s) return {};
  return { title: s.title, description: s.hook };
}

export default async function SummaryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await getSummary(slug);
  if (!s) notFound();

  const paragraphs = s.body.split(/\n\s*\n/).filter(Boolean);

  return (
    <article className="max-w-2xl mx-auto px-4">
      {s.category && <Badge variant="secondary">{s.category.name}</Badge>}
      <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-bold leading-tight">{s.title}</h1>
      <p className="mt-3 text-lg sm:text-xl text-muted-foreground">{s.hook}</p>

      {s.image_url && (
        <figure className="mt-6">
          <div className="relative aspect-video overflow-hidden rounded-lg">
            <Image
              src={s.image_url}
              alt={s.title}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
          {s.image_credit && (
            <figcaption className="mt-1 text-xs text-muted-foreground">{s.image_credit}</figcaption>
          )}
        </figure>
      )}

      <div className="mt-6 space-y-4 font-serif text-lg leading-8">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      {s.key_points.length > 0 && (
        <section className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Key points</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {s.key_points.map((k, i) => (
              <li key={i}>{k}</li>
            ))}
          </ul>
        </section>
      )}

      <CreditBox
        sourceTitle={s.source_title}
        sourceUrl={s.source_url}
        license={s.license}
        author={s.author}
      />
    </article>
  );
}
