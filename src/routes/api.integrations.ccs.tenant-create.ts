import { createFileRoute } from "@tanstack/react-router";
import {
  authorizeCcs,
  errorResponse,
  upsertCcsTenant,
  type CcsTenant,
} from "@/lib/ccsTenantSync.server";

export const Route = createFileRoute("/api/integrations/ccs/tenant-create")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authError = authorizeCcs(request);
        if (authError) return authError;
        try {
          const body: unknown = await request.json();
          const tenant = body && typeof body === "object" && !Array.isArray(body)
            ? ((body as { tenant?: unknown }).tenant ?? body)
            : null;
          if (!tenant || typeof tenant !== "object" || Array.isArray(tenant)) {
            return Response.json(
              { success: false, code: "invalid-argument", message: "A tenant object is required." },
              { status: 400 },
            );
          }
          const result = await upsertCcsTenant(tenant as CcsTenant);
          return Response.json(
            { success: true, tenantId: result.tenant["tenantId"], created: result.created, tenant: result.tenant, warnings: [] },
            { status: result.created ? 201 : 200 },
          );
        } catch (error) {
          return errorResponse(error, "tenant-create");
        }
      },
    },
  },
});
