import { Skeleton } from "@/components/ui/skeleton";

export default function SummaryLoading() {
  return (
    <div
      className="max-w-2xl mx-auto px-4"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading summary"
    >
      <Skeleton className="h-6 w-24" />
      <Skeleton className="mt-3 h-10 w-4/5" />
      <Skeleton className="mt-3 h-6 w-full" />
      <Skeleton className="mt-6 aspect-video w-full rounded-lg" />
      <div className="mt-6 space-y-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-5 w-full" />
        ))}
      </div>
      <Skeleton className="mt-8 h-24 w-full rounded-lg" />
    </div>
  );
}
