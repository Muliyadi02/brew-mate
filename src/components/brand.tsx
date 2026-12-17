import { Coffee } from "lucide-react";

import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground",
        className,
      )}
    >
      <Coffee className="h-5 w-5" aria-hidden />
    </span>
  );
}
