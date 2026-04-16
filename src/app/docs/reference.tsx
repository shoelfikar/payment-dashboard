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
  // shortcut: the button has no route to gateway-service yet, F9-T5 adds it.
  hideTestRequestButton: true,
  theme: "none",
  forceDarkModeState: "light",
  hideDarkModeToggle: true,
  hideModels: true,
  // Its input lacks aria-expanded, and the menu shows all endpoints.
  hideSearch: true,
  defaultHttpClient: { targetKey: "shell", clientKey: "curl" },
  localization: { locale: "id", translations },
} as const;

export function Reference({
  merchant,
  admin,
}: {
  merchant: Record<string, unknown>;
  admin: Record<string, unknown>;
}) {
  return (
    <ApiReference
      configuration={[
        { ...shared, title: "API merchant", slug: "merchant", content: merchant },
        { ...shared, title: "API admin", slug: "admin", content: admin },
      ]}
    />
  );
}
