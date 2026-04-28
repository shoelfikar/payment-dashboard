"use client";

import AdminError from "../(admin)/error";

export default function DocsError(props: { retry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-8">
      <AdminError {...props} />
    </main>
  );
}
