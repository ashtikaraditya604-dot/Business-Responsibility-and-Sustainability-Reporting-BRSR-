import { createFileRoute } from "@tanstack/react-router";
import {
  authorizeCcs,
  decodeTenantCursor,
  encodeTenantCursor,
  errorResponse,
  listCcsTenants,
} from "@/lib/ccsTenantSync.server";

export const Route = createFileRoute("/api/integrations/ccs/tenant-sync/all")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        console.log("[CCS SYNC] Request received:", {
          method: request.method,
          url: request.url,
          timestamp: new Date().toISOString(),
        });

        const authError = authorizeCcs(request);

        if (authError) {
          console.error("[CCS SYNC] Authorization failed");
          return authError;
        }

        console.log("[CCS SYNC] Authorization successful");

        try {
          const body: unknown = await request.json();
          const input = body && typeof body === "object" && !Array.isArray(body)
            ? body as { limit?: unknown; cursor?: unknown; updatedSince?: unknown }
            : {};
          const pageSize = input.limit === undefined ? 100 : Number(input.limit);
          if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 500) {
            return Response.json(
              { success: false, code: "invalid-argument", message: "limit must be a whole number from 1 to 500." },
              { status: 400 },
            );
          }

          const since = input.updatedSince === undefined ? null : new Date(String(input.updatedSince));
          if (since && Number.isNaN(since.getTime())) {
            return Response.json(
              { success: false, code: "invalid-argument", message: "updatedSince must be a valid ISO date/time." },
              { status: 400 },
            );
          }
          if (input.updatedSince !== undefined && !since) {
            return Response.json(
              { success: false, code: "invalid-argument", message: "updatedSince must be a valid ISO date/time." },
              { status: 400 },
            );
          }

          const cursor = input.cursor === undefined ? null : decodeTenantCursor(String(input.cursor));
          let tenants = await listCcsTenants();
          if (since) {
            tenants = tenants.filter((tenant) => {
              const updatedAt = tenant["updatedAt"] ? new Date(String(tenant["updatedAt"])) : null;
              return updatedAt !== null && !Number.isNaN(updatedAt.getTime()) && updatedAt > since;
            });
            tenants.sort((a, b) => {
              const dateOrder = String(a["updatedAt"] ?? "").localeCompare(String(b["updatedAt"] ?? ""));
              return dateOrder || String(a["id"]).localeCompare(String(b["id"]));
            });
          } else {
            tenants.sort((a, b) => String(a["id"]).localeCompare(String(b["id"])));
          }

          if (cursor) {
            tenants = tenants.filter((tenant) => {
              if (since && cursor.updatedAt) {
                const timestamp = String(tenant["updatedAt"] ?? "");
                return timestamp > cursor.updatedAt || (timestamp === cursor.updatedAt && String(tenant["id"]) > cursor.id);
              }
              return String(tenant["id"]) > cursor.id;
            });
          }

          const page = tenants.slice(0, pageSize);
          const last = page.at(-1);
          const nextCursor = tenants.length > pageSize && last
            ? encodeTenantCursor({
              id: String(last["id"]),
              ...(since ? { updatedAt: String(last["updatedAt"] ?? "") } : {}),
            })
            : null;
          return Response.json({ success: true, count: page.length, tenants: page, nextCursor });
        } catch (error) {
          console.error("[CCS SYNC] Tenant fetch failed:", error);
          return errorResponse(error, "tenant-sync/all");
        }
      },
    },
  },
});
