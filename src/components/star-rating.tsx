import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

export function StarRating({
  value,
  onChange,
  size = "md",
}: {
  value: number;
  onChange?: (value: number) => void;
  size?: "sm" | "md";
}) {
  const iconClass = size === "sm" ? "h-4 w-4" : "h-6 w-6";
  if (!onChange) {
    return (
      <div className="flex items-center gap-0.5" role="img" aria-label={`Rating ${value} dari 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            className={cn(iconClass, n <= value ? "fill-caramel text-caramel" : "text-border")}
          />
        ))}
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`Beri rating ${n} bintang`}
          aria-pressed={n === value}
          onClick={() => onChange(n)}
          className="rounded-md p-0.5 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Star className={cn(iconClass, n <= value ? "fill-caramel text-caramel" : "text-border")} />
        </button>
      ))}
    </div>
  );
}
