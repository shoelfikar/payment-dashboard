import { ExternalLink } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const panel = "flex flex-col gap-4 rounded-xl p-5 ring-1 ring-border";

export function Wallet({
  name,
  url,
  returned,
}: {
  name: string;
  url: string;
  returned: boolean;
}) {
  return (
    <div className={panel}>
      <div className="flex flex-col gap-1">
        <p className="text-muted-foreground">
          {returned ? "Belum menyetujui pembayaran?" : "Metode pembayaran"}
        </p>
        <p className="text-2xl font-bold">{name}</p>
      </div>
      {/* In this tab, because the wallet brings the customer back to it. */}
      <a
        href={url}
        rel="noreferrer"
        className={cn(
          buttonVariants({ variant: returned ? "outline" : "default" }),
          "w-full",
        )}
      >
        <ExternalLink aria-hidden />
        {returned ? `Buka ${name} lagi` : `Bayar dengan ${name}`}
      </a>
    </div>
  );
}

/** As tall as the panel that takes its place. */
export function WalletSkeleton() {
  return (
    <div aria-hidden className={panel}>
      <div className="flex flex-col gap-1">
        <Skeleton className="my-0.5 h-5 w-40 max-w-full" />
        <Skeleton className="my-1 h-6 w-32 max-w-full" />
      </div>
      <Skeleton className="h-11 md:h-9" />
    </div>
  );
}
