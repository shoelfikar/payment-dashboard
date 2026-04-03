import { cn } from "@/lib/utils";

const colors: Record<string, string> = {
  paid: "border-stamp bg-stamp text-white",
  unknown: "border-warning text-warning",
  failed: "border-destructive text-destructive",
};

/** The label says it all. The color only helps to scan a list. */
export function Status({ value, label }: { value: string; label: string }) {
  return (
    <span
      className={cn(
        "inline-block rounded-sm border px-2 py-0.5 text-sm font-medium whitespace-nowrap",
        colors[value] ?? "border-carbon-deep text-ink-soft",
      )}
    >
      {label}
    </span>
  );
}
