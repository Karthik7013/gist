import type { Metadata } from "next";
import Link from "next/link";
import { Inter, Source_Serif_4 } from "next/font/google";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "sonner";
import { getUser } from "@/lib/auth";
import { AccountMenu } from "@/components/account-menu";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-source-serif" });

export const metadata: Metadata = {
  title: { default: "Gist", template: "%s | Gist" },
  description: "Learn something new in 2 minutes. Short, source-grounded summaries.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let user;
  try {
    user = await getUser();
  } catch {
    user = undefined;
  }

  return (
    <html lang="en" className={`${inter.variable} ${serif.variable}`}>
      <body className="min-h-screen antialiased">
        <TooltipProvider>
          <header className="border-b">
            <div className="mx-auto max-w-3xl px-4 py-3">
              <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                <div className="flex items-center gap-3 flex-shrink-0">
                  <Link href="/" className="font-serif text-2xl font-bold text-primary">
                    Gist
                  </Link>
                </div>
                <div className="flex-1 min-w-0">
                  <form
                    action="/search"
                    className="flex w-full max-w-xs lg:max-w-none"
                  >
                    <Input
                      name="q"
                      type="search"
                      placeholder="Search any topic"
                      aria-label="Search"
                      className="w-full"
                    />
                  </form>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {user ? (
                    <AccountMenu
                      user={{
                        email: user.email,
                        name: user.user_metadata?.full_name,
                      }}
                      isAdmin={user.app_metadata?.role === "admin"}
                    />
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
          <main className="mx-auto max-w-3xl px-4 py-6">{children}</main>
          <footer className="mx-auto max-w-3xl px-4 py-8 text-xs text-muted-foreground">
            Summaries are AI-generated from open sources. Changes were made.{" "}
            <Link href="/sources" className="underline">
              Sources and licenses
            </Link>
          </footer>
          <Toaster position="bottom-right" />
        </TooltipProvider>
      </body>
    </html>
  );
}
