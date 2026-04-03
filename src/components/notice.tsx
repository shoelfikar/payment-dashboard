import type { LucideIcon } from "lucide-react";

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

/** Fills the place of content that is empty, missing or broken. */
export function Notice({
  icon: Icon,
  title,
  text,
  children,
  ...props
}: {
  icon: LucideIcon;
  title: React.ReactNode;
  text?: React.ReactNode;
} & Omit<React.ComponentProps<"div">, "title">) {
  return (
    <Empty className="flex-none rounded-xl bg-card py-16 ring-1 ring-border" {...props}>
      <EmptyHeader>
        <EmptyMedia variant="icon" className="size-11">
          <Icon aria-hidden className="size-5" />
        </EmptyMedia>
        <EmptyTitle className="text-lg font-semibold">{title}</EmptyTitle>
        {text && <EmptyDescription>{text}</EmptyDescription>}
      </EmptyHeader>
      {children && <EmptyContent>{children}</EmptyContent>}
    </Empty>
  );
}
