import { createFileRoute } from "@tanstack/react-router";

function toErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object") {
    const e = error as any;
    return e.error?.message || e.message || JSON.stringify(e);
  }
  return String(error);
}

export const Route = createFileRoute("/brsr-delete-report")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const { deleteDynamicFolderTree } = await import(
            "@/lib/cloudinary.server"
          );

          const body = await request.json();
          const tenantId = body?.tenantId;
          const reportId = body?.reportId;

          if (typeof tenantId !== "string" || typeof reportId !== "string") {
            return Response.json(
              { error: "Missing tenantId or reportId." },
              { status: 400 },
            );
          }

          const reportFolder = `OmneVu-BRSR/v1/${tenantId}/${reportId}`;

          await deleteDynamicFolderTree(reportFolder);

          return Response.json({ success: true });
        } catch (error) {
          console.error("Cloudinary report deletion failed:", error);

          return Response.json(
            { error: toErrorMessage(error) },
            { status: 500 },
          );
        }
      },
    },
  },
});