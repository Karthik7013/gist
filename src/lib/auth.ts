import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export async function getUser() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  return data.user;
}