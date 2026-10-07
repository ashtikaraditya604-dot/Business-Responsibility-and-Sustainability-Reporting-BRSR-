import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/brsr-delete-report",
)({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const {
            deleteDynamicFolderTree,
          } = await import(
            "@/lib/cloudinary.server"
          );

          const body =
            await request.json();

          const tenantId =
            body?.tenantId;

          const reportId =
            body?.reportId;

          if (
            typeof tenantId !== "string" ||
            typeof reportId !== "string"
          ) {
            return Response.json(
              {
                error:
                  "Missing tenantId or reportId.",
              },
              {
                status: 400,
              },
            );
          }

          const reportFolder =
            `OmneVu-BRSR/${tenantId}/${reportId}`;

          await deleteDynamicFolderTree(
            reportFolder,
          );

          return Response.json({
            success: true,
          });
        } catch (error) {
          console.error(
            "Cloudinary report deletion failed:",
            error,
          );

          return Response.json(
            {
              error:
                error instanceof Error
                  ? error.message
                  : "Failed to delete Cloudinary report files.",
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