import { createFileRoute } from "@tanstack/react-router";
import {
  authorizeCcs,
  errorResponse,
  getCcsTenant,
} from "@/lib/ccsTenantSync.server";

export const Route = createFileRoute("/api/integrations/ccs/tenant-sync")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authError = authorizeCcs(request);
        if (authError) return authError;
        try {
          const body: unknown = await request.json();
          const tenantId = body && typeof body === "object" && !Array.isArray(body)
            ? (body as { tenantId?: unknown }).tenantId
            : undefined;
          if (typeof tenantId !== "string" || !tenantId.trim()) {
            return Response.json(
              { success: false, code: "invalid-argument", message: "tenantId is required." },
              { status: 400 },
            );
          }

          const id = tenantId.trim();
          const tenant = await getCcsTenant(id);
          return tenant
            ? Response.json({ success: true, found: true, tenant })
            : Response.json({
                success: true,
                found: false,
                tenantId: id,
                tenant: null,
                message: `Tenant ${id} does not exist in BRSR.`,
              });
        } catch (error) {
          return errorResponse(error, "tenant-sync");
        }
      },
    },
  },
});
