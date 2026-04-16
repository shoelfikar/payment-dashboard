"use client";

import dynamic from "next/dynamic";

import { Loading } from "./loading-reference";
import { translations } from "./translations";
import "@scalar/api-reference-react/style.css";
import "./reference.css";

// Its code only runs in a browser.
const ApiReference = dynamic(
  () =>
    import("@scalar/api-reference-react").then((m) => m.ApiReferenceReact),
  { ssr: false, loading: Loading },
);

const shared = {
  // Nothing may leave this site, and nothing pasted here may stay in the browser.
  agent: { disabled: true },
  mcp: { disabled: true },
  telemetry: false,
  withDefaultFonts: false,
  persistAuth: false,
  hideClientButton: true,
  hideOpenInAiLinks: true,
  showDeveloperTools: "never",
  theme: "none",
  forceDarkModeState: "light",
  hideDarkModeToggle: true,
  hideModels: true,
  // Its input lacks aria-expanded, and the menu shows all endpoints.
  hideSearch: true,
  defaultHttpClient: { targetKey: "shell", clientKey: "curl" },
  localization: { locale: "id", translations },
} as const;

/** Sends a request of the page through this server. */
async function sendTo(api: string, request: Request) {
  if (!request.url.startsWith(`${api}/`)) {
    throw new Error(`Permintaan hanya bisa dikirim ke ${api}`);
  }
  return fetch(`/docs/try${request.url.slice(api.length)}`, {
    method: request.method,
    headers: request.headers,
    // Browsers do not send the body of a Request again over HTTP/1.1.
    body: request.method === "POST" ? await request.arrayBuffer() : undefined,
    signal: request.signal,
  });
}

export function Reference({
  api,
  merchant,
  admin,
}: {
  api: string;
  merchant: Record<string, unknown>;
  admin: Record<string, unknown>;
}) {
  const both = {
    ...shared,
    customFetch: (input: string | URL | Request, init?: RequestInit) =>
      sendTo(api, new Request(input, init)),
  };
  return (
    <ApiReference
      configuration={[
        { ...both, title: "API merchant", slug: "merchant", content: merchant },
        { ...both, title: "API admin", slug: "admin", content: admin },
      ]}
    />
  );
}
