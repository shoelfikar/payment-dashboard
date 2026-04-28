import { ArrowLeft } from "lucide-react";

import { Brand } from "@/components/brand";

export default function DocsLayout({ children }: LayoutProps<"/docs">) {
  return (
    <>
      <nav
        aria-label="Menu utama"
        className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 bg-sidebar px-4 text-sidebar-foreground"
      >
        <Brand />
        {/* A full page load, so nothing of Scalar stays on the next page. */}
        <a
          href="/"
          className="flex h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring md:h-9"
        >
          <ArrowLeft aria-hidden className="size-4" />
          Dashboard
        </a>
      </nav>
      {children}
    </>
  );
}
