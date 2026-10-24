import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/brsr-upload-evidence")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const {
          uploadEvidenceToCloudinary,
        } = await import(
          "@/lib/cloudinary.server"
        );
        try {
          const formData = await request.formData();

          const file = formData.get("file");
          const tenantId = formData.get("tenantId");
          const reportId = formData.get("reportId");
          const disclosureId = formData.get("disclosureId");

          if (!(file instanceof File)) {
            return Response.json(
              { error: "No file was provided." },
              { status: 400 },
            );
          }

          if (
            typeof tenantId !== "string" ||
            typeof reportId !== "string" ||
            typeof disclosureId !== "string"
          ) {
            return Response.json(
              { error: "Missing upload information." },
              { status: 400 },
            );
          }

          const safeFileName = file.name.replace(
            /[^a-zA-Z0-9._-]/g,
            "_",
          );

          const folder =
            `OmneVu-BRSR/v1/${tenantId}/${reportId}/evidence/${disclosureId}`;

          const arrayBuffer =
            await file.arrayBuffer();

          const buffer =
            Buffer.from(arrayBuffer);

          const result =
            await uploadEvidenceToCloudinary(
              buffer,
              folder,
              safeFileName,
            );

          return Response.json({
            success: true,
            cloudinaryUrl: result.secure_url,
            publicId: result.public_id,
            fileName: file.name,
            fileSize: file.size,
            contentType:
              file.type || "application/octet-stream",
            resourceType: result.resource_type,
          });
        } catch (error) {
          console.error(
            "Cloudinary evidence upload failed:",
            error,
          );

          return Response.json(
            {
              error: "Failed to upload evidence file.",
            },
            { status: 500 },
          );
        }
      },
    },
  },
});