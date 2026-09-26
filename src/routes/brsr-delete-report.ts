import { createFileRoute } from "@tanstack/react-router";
import { v2 as cloudinary } from "cloudinary";

const cloudName =
  process.env["CLOUDINARY_CLOUD_NAME"];

const apiKey =
  process.env["CLOUDINARY_API_KEY"];

const apiSecret =
  process.env["CLOUDINARY_API_SECRET"];

if (!cloudName || !apiKey || !apiSecret) {
  throw new Error(
    "Cloudinary environment variables are missing.",
  );
}

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
});

/**
 * Deletes a Cloudinary folder and all of its
 * empty subfolders, starting from the deepest level.
 */
async function deleteCloudinaryFolderTree(
  folderPath: string,
) {
  const response =
    await cloudinary.api.sub_folders(folderPath, {
      max_results: 500,
    });

  const subfolders = response.folders ?? [];

  // Delete child folders first.
  for (const folder of subfolders) {
    await deleteCloudinaryFolderTree(
      folder.path,
    );
  }

  // Delete the current folder after
  // all child folders have been removed.
  await cloudinary.api.delete_folder(
    folderPath,
  );
}

export const Route = createFileRoute(
  "/brsr-delete-report",
)({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();

          const tenantId = body?.tenantId;
          const reportId = body?.reportId;

          if (
            typeof tenantId !== "string" ||
            typeof reportId !== "string"
          ) {
            return Response.json(
              {
                error:
                  "Missing tenantId or reportId.",
              },
              { status: 400 },
            );
          }

          const reportFolder =
            `OmneVu-BRSR/${tenantId}/${reportId}`;

          const prefix =
            `${reportFolder}/`;

          // --------------------------------
          // 1. Delete image assets
          // --------------------------------

          await cloudinary.api.delete_resources_by_prefix(
            prefix,
            {
              resource_type: "image",
              type: "upload",
            },
          );

          // --------------------------------
          // 2. Delete older raw assets
          // --------------------------------

          await cloudinary.api.delete_resources_by_prefix(
            prefix,
            {
              resource_type: "raw",
              type: "upload",
            },
          );

          // --------------------------------
          // 3. Delete empty Cloudinary
          //    folders
          // --------------------------------

          try {
            await deleteCloudinaryFolderTree(reportFolder);
          } catch (folderError) {
            console.warn(
              "Cloudinary folder cleanup failed, continuing report deletion:",
              folderError,
            );
          }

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
                "Failed to delete Cloudinary report files.",
            },
            { status: 500 },
          );
        }
      },
    },
  },
});