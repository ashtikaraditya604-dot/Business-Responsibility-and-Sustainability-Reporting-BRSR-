import { createFileRoute } from "@tanstack/react-router";
import { handleTenantPurge } from "@/lib/tenantPurge.server";

export const Route = createFileRoute("/api/brsr/tenant-purge")({
  server: {
    handlers: {
      POST: ({ request }) => handleTenantPurge(request),
      OPTIONS: ({ request }) => handleTenantPurge(request),
    },
  },
});
