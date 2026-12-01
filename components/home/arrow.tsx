import { cn } from "@/lib/utils";

/** The homepage's one directional mark: a fine up-right arrow drawn in the current colour. Decorative. */
export function ArrowUpRight({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={cn("home-arrow", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
    >
      <path d="M6 18 18 6M8.5 6H18v9.5" />
    </svg>
  );
}
