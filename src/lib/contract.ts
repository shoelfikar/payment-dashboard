import "server-only";

import { parse } from "yaml";

type Contract = {
  info: Record<string, unknown>;
  security?: unknown;
  tags: { name: string }[];
  paths: Record<string, Record<string, unknown>>;
  webhooks?: unknown;
  components: {
    securitySchemes: Record<string, unknown>;
    parameters: Record<string, object>;
  };
};

/** Where merchants reach gateway-service. This server uses GATEWAY_URL. */
const api = new URL(
  process.env.API_URL ?? "http://localhost:18080",
).href.replace(/\/$/, "");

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
        parameters: {
          ...all.components.parameters,
          // With a fixed key, everyone who tries a request would get the
          // payment of the first one.
          IdempotencyKey: {
            ...all.components.parameters.IdempotencyKey,
            example: crypto.randomUUID(),
          },
        },
        securitySchemes: { [scheme]: all.components.securitySchemes[scheme] },
      },
    };
  };
  return {
    api,
    merchant: part(false, "merchantKey"),
    admin: {
      ...part(true, "adminSession"),
      info: { ...all.info, title: "API admin", description: undefined },
      security: undefined,
      webhooks: undefined,
    },
  };
}

export function isInContract(yaml: string, method: string, path: string) {
  const { paths }: Contract = parse(yaml);
  const parts = path.split("/");
  return Object.entries(paths).some(([known, operations]) => {
    const names = known.split("/");
    return (
      method.toLowerCase() in operations &&
      names.length === parts.length &&
      names.every((name, i) =>
        name.startsWith("{") ? parts[i] !== "" : name === parts[i],
      )
    );
  });
}
