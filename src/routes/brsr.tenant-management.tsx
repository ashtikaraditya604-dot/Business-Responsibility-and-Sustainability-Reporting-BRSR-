import { createFileRoute } from "@tanstack/react-router";

import BRSTenantManagement from "@/components/brsr/BRSTenantManagement";

export const Route = createFileRoute(
  "/brsr/tenant-management",
)({
  component: BRSTenantManagement,

  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const {
            createTenantFolder,
          } = await import(
            "@/lib/cloudinary.server"
          );

          const body =
            await request.json();

          const tenantId =
            body?.tenantId;

          if (
            typeof tenantId !== "string"
          ) {
            return Response.json(
              {
                error:
                  "Missing tenantId.",
              },
              {
                status: 400,
              },
            );
          }

          await createTenantFolder(
            tenantId,
          );

          return Response.json({
            success: true,
            folder:
              `<OmneVu-BRSR /v1/${tenantId}`,
          });
        } catch (error) {
          console.error(
            "Cloudinary tenant folder creation failed:",
            error,
          );

          return Response.json(
            {
              error:
                error instanceof Error
                  ? error.message
                  : "Failed to create Cloudinary tenant folder.",
            },
            {
              status: 500,
            },
          );
        }
      },
    },
  },
});