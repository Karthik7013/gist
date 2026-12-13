"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function StatusFilter({ status }: { status?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <Select
      defaultValue={status ?? "all"}
      onValueChange={(value: string) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("status", value);
        params.delete("page");
        router.push(`/admin/drafts?${params.toString()}`);
      }}
    >
      <SelectTrigger className="w-40">
        <SelectValue placeholder="Status" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All Statuses</SelectItem>
        <SelectItem value="draft">Draft</SelectItem>
        <SelectItem value="published">Published</SelectItem>
        <SelectItem value="rejected">Rejected</SelectItem>
        <SelectItem value="unpublished">Unpublished</SelectItem>
      </SelectContent>
    </Select>
  );
}
