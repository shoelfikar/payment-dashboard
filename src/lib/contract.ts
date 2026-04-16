import "server-only";

import { parse } from "yaml";

type Contract = {
  info: Record<string, unknown>;
  security?: unknown;
  tags: { name: string }[];
  paths: Record<string, unknown>;
  webhooks?: unknown;
  components: { securitySchemes: Record<string, unknown> };
};

/** Where merchants reach gateway-service. This server uses GATEWAY_URL. */
const api = process.env.API_URL ?? "http://localhost:18080";

/** Gives the merchant part and the admin part of openapi.yaml. */
export function splitContract(yaml: string) {
  const all: Contract = parse(yaml);
  const part = (admin: boolean, scheme: string) => {
    const paths = Object.fromEntries(
      Object.entries(all.paths).filter(
        ([path]) => path.startsWith("/v1/admin/") === admin,
      ),
    );
    return {
      ...all,
      servers: [{ url: api }],
      paths,
      tags: all.tags.filter(({ name }) => name.startsWith("Admin: ") === admin),
      components: {
        ...all.components,
        securitySchemes: { [scheme]: all.components.securitySchemes[scheme] },
      },
    };
  };
  return {
    merchant: part(false, "merchantKey"),
    admin: {
      ...part(true, "adminSession"),
      info: { ...all.info, title: "API admin", description: undefined },
      security: undefined,
      webhooks: undefined,
    },
  };
}
