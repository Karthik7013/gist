"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";

export function SearchForm() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(() => {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    });
  }

  return (
    <form
      action="/search"
      onSubmit={handleSubmit}
      className="relative flex-1 min-w-0"
      aria-busy={isPending}
    >
      <Input
        name="q"
        type="search"
        placeholder="Search any topic"
        aria-label="Search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        disabled={isPending}
        className="w-full pr-10"
      />
      {isPending && (
        <Loader2
          className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground"
          aria-hidden="true"
        />
      )}
      <button type="submit" className="sr-only">
        Search
      </button>
    </form>
  );
}
