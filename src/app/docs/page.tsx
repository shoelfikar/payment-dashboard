import type { Metadata } from "next";
import { Suspense } from "react";

import { fetchContract } from "@/lib/admin";
import { splitContract } from "@/lib/contract";

import { Loading } from "./loading-reference";
import { Reference } from "./reference";

export const metadata: Metadata = { title: "Dokumentasi API" };

export default function DocsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Contract />
    </Suspense>
  );
}

async function Contract() {
  return <Reference {...splitContract(await fetchContract())} />;
}
