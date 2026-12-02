import * as React from "react";
import { cn } from "@/lib/utils";

const Alert = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { variant?: "default" | "destructive" | "info" | "success" | "warning" }
}(({ className, variant = "default", ...props }, ref) => {
  return (
    <div
      ref={ref}
      role="alert"
      className={cn(
        "relative rounded-lg border p-4",
        {
          default: "bg-background text-foreground border-border",
          destructive:
            "bg-destructive/10 text-destructive border-destructive/50",
          info: "bg-blue-50 text-blue-800 border-blue-200",
          success: "bg-green-50 text-green-800 border-green-200",
          warning: "bg-amber-50 text-amber-800 border-amber-200",
        }[variant],
        className
      )}
      {...props}
    />
  );
});
Alert.displayName = "Alert";

const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm [&_p]:leading-relaxed", className)}
    {...props}
  />
));
AlertDescription.displayName = "AlertDescription";

export { Alert, AlertDescription };
