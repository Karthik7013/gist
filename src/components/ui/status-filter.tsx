"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

export function StatusFilter({ status }: { status?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("status", e.target.value);
      params.delete("page");
      router.push(`/admin/drafts?${params.toString()}`);
    },
    [router, searchParams]
  );

  return (
    <select
      defaultValue={status ?? "all"}
      onChange={handleChange}
      className="border rounded-md px-3 py-2 text-sm"
    >
      <option value="all">All Statuses</option>
      <option value="draft">Draft</option>
      <option value="rejected">Rejected</option>
      <option value="unpublished">Unpublished</option>
    </select>
  );
}
