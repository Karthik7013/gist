"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type PendingSubmitButtonProps = Omit<
  React.ComponentProps<typeof Button>,
  "type" | "children"
> & {
  children: React.ReactNode;
  loadingText: string;
  iconOnly?: boolean;
};

export function PendingSubmitButton({
  children,
  loadingText,
  iconOnly = false,
  disabled,
  ...props
}: PendingSubmitButtonProps) {
  const [pending, setPending] = useState(false);

  return (
    <Button
      {...props}
      type="submit"
      disabled={disabled || pending}
      aria-busy={pending}
      aria-label={iconOnly && pending ? loadingText : props["aria-label"]}
      onClick={() => setPending(true)}
    >
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          {!iconOnly && loadingText}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
