import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseAdmin } from "./supabase-admin";

export async function getUser() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function isAdmin(userId: string): Promise<boolean> {
  const { data } = await supabaseAdmin
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();
  return data?.role === "admin";
}

// Alternative: check app_metadata.role from JWT (faster, no DB call)
// Requires setting role in Supabase Dashboard → Authentication → Users → Raw App Meta Data
interface AppMetadata {
  role?: string;
  [key: string]: unknown;
}

interface ClaimsWithAppMetadata {
  app_metadata?: AppMetadata;
  [key: string]: unknown;
}

export function isAdminFromClaims(claims: ClaimsWithAppMetadata): boolean {
  return claims?.app_metadata?.role === "admin";
}