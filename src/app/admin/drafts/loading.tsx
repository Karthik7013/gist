import { Skeleton } from "@/components/ui/skeleton";

export default function DraftsLoading() {
  return (
    <div
      className="space-y-6"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading drafts"
    >
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <Skeleton className="h-10 w-40" />
      <div className="overflow-hidden rounded-md border">
        <div className="flex gap-4 border-b p-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-4 flex-1" />
          ))}
        </div>
        {Array.from({ length: 6 }).map((_, row) => (
          <div key={row} className="flex gap-4 border-b p-4 last:border-b-0">
            {Array.from({ length: 6 }).map((_, cell) => (
              <Skeleton key={cell} className="h-5 flex-1" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
