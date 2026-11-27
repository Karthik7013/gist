import type { Metadata } from "next";
import Link from "next/link";
import { Inter, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-source-serif" });

export const metadata: Metadata = {
  title: { default: "Gist", template: "%s | Gist" },
  description: "Learn something new in 2 minutes. Short, source-grounded summaries.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${serif.variable}`}>
      <body className="min-h-screen antialiased">
        <header className="border-b border-line">
          <div className="mx-auto flex max-w-3xl items-center gap-4 px-4 py-3">
            <Link href="/" className="font-serif text-2xl font-bold text-accent">
              Gist
            </Link>
            <form action="/search" className="ml-auto flex-1 sm:max-w-xs">
              <input
                name="q"
                type="search"
                placeholder="Search any topic"
                className="w-full rounded-full border border-line bg-card px-4 py-2 text-sm outline-none focus:border-accent"
              />
            </form>
          </div>
        </header>
        <main className="mx-auto max-w-3xl px-4 py-6">{children}</main>
        <footer className="mx-auto max-w-3xl px-4 py-8 text-xs text-muted">
          Summaries are AI-generated from open sources. Changes were made.{" "}
          <Link href="/sources" className="underline">
            Sources and licenses
          </Link>
        </footer>
      </body>
    </html>
  );
}
