"use client";

import {
  ClipboardList,
  LogOut,
  Plug,
  ReceiptText,
  ScrollText,
} from "lucide-react";
import Link from "next/link";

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

const planned = [
  { name: "Tinjauan", icon: ClipboardList },
  { name: "Provider", icon: Plug },
  { name: "Audit log", icon: ScrollText },
];

export function AppSidebar() {
  const { setOpenMobile } = useSidebar();
  return (
    <Sidebar>
      <nav aria-label="Menu utama" className="flex h-full flex-col">
        <SidebarHeader className="px-4 py-5">
          <Brand />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu className="gap-1">
              <SidebarMenuItem>
                {/* Every page belongs to it, until there is a second one. */}
                <SidebarMenuButton
                  isActive
                  aria-current="true"
                  className="px-3"
                  render={
                    <Link
                      href="/payments"
                      onClick={() => setOpenMobile(false)}
                    />
                  }
                >
                  <ReceiptText aria-hidden />
                  <span>Pembayaran</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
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
