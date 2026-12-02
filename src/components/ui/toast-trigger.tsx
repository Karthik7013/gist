"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "sonner";

export function ToastTrigger() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const status = searchParams.get("ok");

    if (status === "published") {
      toast.success("Summary published successfully.");
    } else if (status === "rejected") {
      toast.warning("Summary rejected.");
    } else if (status === "unpublished") {
      toast.info("Summary unpublished.");
    }

    // Clear the OK param so refreshing doesn't re-toast
    if (status) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("ok");
      router.replace(`/admin/drafts?${params.toString()}`);
    }
  }, [router, searchParams]);

  return null;
}
