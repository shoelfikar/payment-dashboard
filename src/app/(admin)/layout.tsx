import { Brand } from "@/components/brand";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import { AppSidebar } from "./app-sidebar";

export default function AdminLayout({ children }: LayoutProps<"/">) {
  return (
    <SidebarProvider className="max-md:flex-col">
      <AppSidebar />
      <header className="sticky top-0 z-10 flex h-14 items-center gap-2 bg-sidebar px-2 text-sidebar-foreground md:hidden">
        <SidebarTrigger className="size-11 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground [&_svg]:size-5!" />
        <Brand />
      </header>
      <SidebarInset className="min-w-0">
        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-6 md:px-8 md:py-8">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
