import { Badge } from "@/components/ui/badge";

const STATUS_VARIANTS = {
  draft: "secondary",
  published: "default",
  rejected: "destructive",
  unpublished: "outline",
} as const;

export type SummaryStatus = keyof typeof STATUS_VARIANTS;

export function StatusBadge({ status }: { status: string }) {
  const variant = STATUS_VARIANTS[status as SummaryStatus] ?? "secondary";
  return <Badge variant={variant}>{status}</Badge>;
}
