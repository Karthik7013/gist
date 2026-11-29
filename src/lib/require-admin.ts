import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Returns the signed-in user if they are an admin, otherwise null.
 *
 * Use this at the top of every admin API route and server action. The middleware only
 * protects /admin pages, so API routes must check for themselves.
 *
 * auth.getUser() validates the session with Supabase Auth. app_metadata can only be changed
 * server-side (Dashboard or service role), so the role cannot be faked by a client.
 * To make someone an admin, set {"role": "admin"} in their Raw App Meta Data in the
 * Supabase dashboard (Authentication > Users).
 */
export async function requireAdmin() {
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

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.app_metadata?.role !== "admin") return null;
  return user;
}
