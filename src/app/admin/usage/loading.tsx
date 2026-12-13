import { Skeleton } from "@/components/ui/skeleton";

export default function UsageLoading() {
  return (
    <div
      className="space-y-6 max-w-4xl"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading usage data"
    >
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <Skeleton className="h-10 w-64 max-w-full" />
      <div className="rounded-xl border p-6">
        <Skeleton className="mb-6 h-6 w-40" />
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="mb-4 h-8 w-full last:mb-0" />
        ))}
      </div>
    </div>
  );
}
