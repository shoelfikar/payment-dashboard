import { ArrowLeftRight } from "lucide-react";

export function Brand() {
  return (
    <span className="flex items-center gap-2.5 font-bold whitespace-nowrap [font-stretch:112%]">
      <span className="grid size-8 place-items-center rounded-lg bg-white text-primary">
        <ArrowLeftRight aria-hidden className="size-4.5" />
      </span>
      Payment Gateway
    </span>
  );
}
