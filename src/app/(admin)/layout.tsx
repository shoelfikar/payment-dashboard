import Link from "next/link";

import { logout } from "@/app/login/actions";
import { Button } from "@/components/ui/button";

export default function AdminLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="bg-carbon">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-3">
          <Link
            href="/payments"
            className="rounded-sm font-bold [font-stretch:112%]"
          >
            Payment Gateway
          </Link>
          <form action={logout}>
            <Button type="submit" variant="ghost" className="h-9">
              Keluar
            </Button>
          </form>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-5 py-8">
        {children}
      </main>
    </>
  );
}
