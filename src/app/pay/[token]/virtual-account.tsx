import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const panel = "flex flex-col gap-4 rounded-xl p-5 ring-1 ring-border";

export function VirtualAccount({
  bank,
  number,
}: {
  bank: string;
  number: string;
}) {
  const [result, setResult] = useState<"copied" | "failed" | null>(null);

  useEffect(() => {
    if (result !== "copied") return;
    const timer = setTimeout(() => setResult(null), 3_000);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy() {
    try {
      // It does not exist on a page without HTTPS.
      await navigator.clipboard.writeText(number);
      setResult("copied");
    } catch {
      setResult("failed");
    }
  }

  const copied = result === "copied";
  return (
    <div className={panel}>
      <div className="flex flex-col gap-1">
        <p className="text-muted-foreground">Nomor virtual account {bank}</p>
        {/* The gaps are not text, so a manual copy has no spaces either. */}
        <p className="text-2xl font-bold tabular-nums">
          {number.match(/.{1,4}/g)?.map((part, i) => (
            <span key={i} className="mr-2 inline-block last:mr-0">
              {part}
            </span>
          ))}
        </p>
      </div>
      <Button onClick={copy} className="w-full">
        {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
        {copied ? "Nomor disalin" : "Salin nomor"}
      </Button>
      <div role="status" className={result === "failed" ? "" : "sr-only"}>
        {copied && "Nomor disalin"}
        {result === "failed" &&
          "Nomor belum tersalin. Pilih nomornya, lalu salin sendiri."}
      </div>
    </div>
  );
}

/** As tall as the panel that takes its place. */
export function VirtualAccountSkeleton() {
  return (
    <div aria-hidden className={panel}>
      <div className="flex flex-col gap-1">
        <Skeleton className="my-0.5 h-5 w-48 max-w-full" />
        <Skeleton className="my-1 h-6 w-60 max-w-full" />
      </div>
      <Skeleton className="h-11 md:h-9" />
    </div>
  );
}
