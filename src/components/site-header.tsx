"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AccountMenu } from "@/components/account-menu";
import { SearchForm } from "@/components/search-form";

type SiteHeaderProps = {
  user?: {
    email?: string | null;
    name?: string | null;
  };
  isAdmin: boolean;
};

export function SiteHeader({ user, isAdmin }: SiteHeaderProps) {
  const pathname = usePathname();

  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;

  return (
    <header className="border-b">
      <div className="mx-auto max-w-3xl px-4 py-3">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex-shrink-0 font-serif text-2xl font-bold text-primary">
            Gist
          </Link>
          <SearchForm />
          <div className="flex items-center gap-2 flex-shrink-0">
            {user ? (
              <AccountMenu user={user} isAdmin={isAdmin} />
            ) : (
              <Link
                href="/login"
                className="text-sm text-muted-foreground hover:underline"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
