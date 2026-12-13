import { createClient } from "@supabase/supabase-js";

// Service role client for batch scripts (bypasses RLS)
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
}

export const supabaseBatch = createClient(url, serviceKey, {
  auth: { persistSession: false },
});

export async function getPendingTopics(limit = 10) {
  const { data, error } = await supabaseBatch
    .from("requested_topics")
    .select("term, request_count, last_requested_at")
    .order("last_requested_at", { ascending: true })
    .limit(limit);

  if (error) throw error;
  return data ?? [];
}

export async function markTopicProcessed(term) {
  const { error } = await supabaseBatch
    .from("requested_topics")
    .delete()
    .eq("term", term);

  if (error) throw error;
}

export async function markTopicError(term, errorMsg) {
  const { error } = await supabaseBatch
    .from("requested_topics")
    .update({ last_requested_at: new Date().toISOString() })
    .eq("term", term);

  if (error) throw error;
  console.error(`Topic "${term}" error: ${errorMsg}`);
}

export async function insertDraft(summary) {
  const { data, error } = await supabaseBatch
    .from("summaries")
    .insert({
      slug: summary.slug,
      title: summary.title,
      hook: summary.hook,
      body: summary.paragraphs.join("\n\n"),
      key_points: summary.key_points,
      category_id: summary.category_id,
      source_id: summary.source_id,
      source_title: summary.source_title,
      source_url: summary.source_url,
      license: summary.license,
      author: summary.author,
      image_url: summary.image_url,
      image_credit: summary.image_credit,
      status: summary.status,
      generated_by: "batch",
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function incrementUsage(provider, kind, calls = 1) {
  const { error } = await supabaseBatch.rpc("increment_usage", {
    p_provider: provider,
    p_kind: kind,
    p_calls: calls,
  });
  if (error) console.warn("Usage log failed:", error.message);
}

export async function getCategoryId(slug) {
  const { data, error } = await supabaseBatch
    .from("categories")
    .select("id")
    .eq("slug", slug)
    .single();

  if (error) return null;
  return data?.id ?? null;
}

export async function getSourceId(name) {
  const { data, error } = await supabaseBatch
    .from("sources")
    .select("id")
    .eq("name", name)
    .single();

  if (error) return null;
  return data?.id ?? null;
}