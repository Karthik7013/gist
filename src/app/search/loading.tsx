import { Skeleton } from "@/components/ui/skeleton";

export default function SearchLoading() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" aria-label="Loading search results">
      <Skeleton className="h-8 w-2/3" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="overflow-hidden rounded-xl border">
            <Skeleton className="aspect-video rounded-none" />
            <div className="space-y-3 p-4">
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
