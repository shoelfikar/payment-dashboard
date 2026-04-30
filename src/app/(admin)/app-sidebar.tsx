"use client";

import {
  BookOpen,
  ClipboardList,
  LogOut,
  Plug,
  ReceiptText,
  ScrollText,
} from "lucide-react";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { Suspense } from "react";

import { logout } from "@/app/login/actions";
import { Brand } from "@/components/brand";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const pages = [
  { segment: "payments", name: "Pembayaran", icon: ReceiptText },
  { segment: "reviews", name: "Tinjauan", icon: ClipboardList },
  { segment: "providers", name: "Provider", icon: Plug },
];
const planned = [{ name: "Audit log", icon: ScrollText }];

function Pages({ active }: { active?: string | null }) {
  const { setOpenMobile } = useSidebar();
  return pages.map(({ segment, name, icon: Icon }) => (
    <SidebarMenuItem key={segment}>
      <SidebarMenuButton
        isActive={segment === active}
        // Also on the pages below it.
        aria-current={segment === active ? "true" : undefined}
        className="px-3"
        render={
          <Link href={`/${segment}`} onClick={() => setOpenMobile(false)} />
        }
      >
        <Icon aria-hidden />
        <span>{name}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  ));
}

function ActivePages() {
  return <Pages active={useSelectedLayoutSegment()} />;
}

export function AppSidebar() {
  return (
    <Sidebar>
      <nav aria-label="Menu utama" className="flex h-full flex-col">
        <SidebarHeader className="px-4 py-5">
          <Brand />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu className="gap-1">
              {/* The build does not know the address of /payments/<id>. */}
              <Suspense fallback={<Pages />}>
                <ActivePages />
              </Suspense>
              {planned.map(({ name, icon: Icon }) => (
                <SidebarMenuItem key={name}>
                  <SidebarMenuButton
                    aria-disabled
                    className="px-3 aria-disabled:opacity-75"
                  >
                    <Icon aria-hidden />
                    {name}
                    <span className="ml-auto rounded-full border border-current px-2 text-xs leading-5">
                      Segera
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              <SidebarMenuItem>
                {/* A full page load, because the styles of Scalar would stay
                    on the pages opened after it. */}
                <SidebarMenuButton className="px-3" render={<a href="/docs" />}>
                  <BookOpen aria-hidden />
                  <span>Dokumentasi API</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t border-sidebar-border">
          <form action={logout}>
            <SidebarMenuButton type="submit" className="px-3">
              <LogOut aria-hidden />
              <span>Keluar</span>
            </SidebarMenuButton>
          </form>
        </SidebarFooter>
      </nav>
    </Sidebar>
  );
}
