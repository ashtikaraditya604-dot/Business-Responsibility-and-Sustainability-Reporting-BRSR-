import { v2 as cloudinary } from "cloudinary";

const cloudName = process.env["CLOUDINARY_CLOUD_NAME"];
const apiKey = process.env["CLOUDINARY_API_KEY"];
const apiSecret = process.env["CLOUDINARY_API_SECRET"];

if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary environment variables are missing.");
}

cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
});

/* ---------- error helpers (Cloudinary rejects with plain objects) ---------- */

function getHttpCode(e: any): number | undefined {
    return e?.http_code ?? e?.error?.http_code;
}

export function isCloudinaryRateLimitError(error: unknown): boolean {
    const status = getHttpCode(error);
    return status === 420 || status === 429;
}

function getErrorMessage(e: any): string {
    if (typeof e === "string") return e;
    return (
        e?.message ??
        e?.error?.message ??
        (() => {
            try {
                return JSON.stringify(e);
            } catch {
                return String(e);
            }
        })()
    );
}

function isNotFound(e: unknown): boolean {
    return (
        getHttpCode(e) === 404 ||
        /not found|can't find|doesn't exist|does not exist/i.test(
            getErrorMessage(e),
        )
    );
}

async function deleteAssetIdsInBatches(assetIds: string[]) {
    for (let i = 0; i < assetIds.length; i += 100) {
        await cloudinary.api.delete_resources_by_asset_ids(
            assetIds.slice(i, i + 100),
        );
    }
}

/**
 * Deletes a complete Cloudinary folder tree.
 * Safe to call when the folder never existed (e.g. a draft report
 * with no uploaded evidence): that is treated as success.
 */
export async function deleteDynamicFolderTree(
    folderPath: string,
): Promise<void> {
    let folderMode: "fixed" | "dynamic" = "dynamic";
    try {
        const config = await cloudinary.api.config({ settings: true });
        if (config.settings?.folder_mode === "fixed") folderMode = "fixed";
    } catch (error) {
        if (isCloudinaryRateLimitError(error)) throw error;
        console.warn(
            "Could not read Cloudinary folder mode, assuming dynamic:",
            getErrorMessage(error),
        );
    }

    await deleteFolderTree(folderPath, folderMode);
}

async function deleteFolderTree(
    folderPath: string,
    assets: "fixed" | "dynamic" | "already-removed",
): Promise<void> {
    // 2. Delete assets in this folder
    try {
        if (assets === "fixed") {
            for (const resourceType of ["image", "video", "raw"] as const) {
                let cursor: string | undefined;
                do {
                    const res = await cloudinary.api.resources({
                        resource_type: resourceType,
                        type: "upload",
                        prefix: `${folderPath}/`,
                        max_results: 500,
                        ...(cursor ? { next_cursor: cursor } : {}),
                    });

                    const ids = (res.resources ?? [])
                        .map((r: { asset_id?: string }) => r.asset_id)
                        .filter((id: string | undefined): id is string =>
                            Boolean(id),
                        );

                    await deleteAssetIdsInBatches(ids);
                    cursor = res.next_cursor;
                } while (cursor);
            }
        } else if (assets === "dynamic") {
            let cursor: string | undefined;
            do {
                const res = await cloudinary.api.resources_by_asset_folder(
                    folderPath,
                    {
                        max_results: 500,
                        ...(cursor ? { next_cursor: cursor } : {}),
                    },
                );

                const ids = ((res.resources ?? []) as Array<{
                    asset_id?: string;
                }>)
                    .map((r) => r.asset_id)
                    .filter((id): id is string => Boolean(id));

                await deleteAssetIdsInBatches(ids);
                cursor = res.next_cursor;
            } while (cursor);
        }
    } catch (error) {
        if (isNotFound(error)) {
            console.warn(
                `Cloudinary folder not found: ${folderPath}. Nothing to clean up.`,
            );
            return;
        }
        throw error;
    }

    // 3. Find and delete subfolders first
    const subfolders: string[] = [];
    try {
        let cursor: string | undefined;
        do {
            const res = await cloudinary.api.sub_folders(folderPath, {
                max_results: 500,
                ...(cursor ? { next_cursor: cursor } : {}),
            });
            for (const f of res.folders ?? []) subfolders.push(f.path);
            cursor = res.next_cursor;
        } while (cursor);
    } catch (error) {
        if (isNotFound(error)) return;
        throw error;
    }

    for (const sub of subfolders) {
        // A fixed-folder prefix already includes assets in every subfolder.
        await deleteFolderTree(sub, assets === "dynamic" ? "dynamic" : "already-removed");
    }

    // 4. Delete the folder itself
    try {
        await cloudinary.api.delete_folder(folderPath);
    } catch (error) {
        if (isNotFound(error)) return;
        if (isCloudinaryRateLimitError(error)) throw error;
        // Don't block report deletion because an empty folder couldn't be removed
        console.warn(
            `Could not delete folder ${folderPath}:`,
            getErrorMessage(error),
        );
    }
}

/**
 * Upload evidence to Cloudinary.
 */
export async function uploadEvidenceToCloudinary(
    buffer: Buffer,
    folder: string,
    publicId: string,
): Promise<{
    secure_url: string;
    public_id: string;
    resource_type: string;
}> {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: "auto",
                public_id: publicId,
                use_filename: false,
                unique_filename: false,
            },
            (error, result) => {
                if (error) {
                    reject(error);
                    return;
                }

                if (!result) {
                    reject(
                        new Error("Cloudinary upload returned no result."),
                    );
                    return;
                }

                resolve({
                    secure_url: result.secure_url,
                    public_id: result.public_id,
                    resource_type: result.resource_type,
                });
            },
        );

        uploadStream.end(buffer);
    });
}

/**
 * Creates the main Cloudinary folder for a tenant.
 */
export async function createTenantFolder(
    tenantId: string,
): Promise<void> {
    const tenantFolder = `OmneVu-BRSR/v1/${tenantId}`;

    await cloudinary.api.create_folder(tenantFolder);
}
