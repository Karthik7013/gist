import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Service role client. SERVER ONLY (admin pages and admin API routes). Bypasses row level security.
// Never import this from a client component.
//
// The client is created on first use, not when the module loads. That way the app still
// builds when SUPABASE_SERVICE_ROLE_KEY is not set, and only admin features need it at runtime.
let client: SupabaseClient | null = null;

function getClient(): SupabaseClient {
  if (client) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  }

  client = createClient(url, serviceKey, { auth: { persistSession: false } });
  return client;
}

export const supabaseAdmin: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    const c = getClient();
    const value = Reflect.get(c, prop, c);
    return typeof value === "function" ? value.bind(c) : value;
  },
});
