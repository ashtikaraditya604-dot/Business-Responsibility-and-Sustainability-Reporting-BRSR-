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
 * Deletes a complete Cloudinary folder tree.
 *
 * Supports both:
 * - Dynamic folder mode
 * - Fixed/legacy folder mode
 */

export async function deleteDynamicFolderTree(
    folderPath: string,
): Promise<void> {
    // --------------------------------------------------
    // 1. Check Cloudinary folder mode
    // --------------------------------------------------

    const config =
        await cloudinary.api.config({
            settings: true,
        });

    const folderMode =
        config?.settings?.folder_mode;

    // --------------------------------------------------
    // 2. Dynamic folder mode
    // --------------------------------------------------

    if (folderMode === "dynamic") {
        let folderExists = true;

        let nextCursor:
            | string
            | undefined;

        try {
            do {
                const response =
                    await cloudinary.api.resources_by_asset_folder(
                        folderPath,
                        {
                            max_results: 500,
                            ...(nextCursor
                                ? {
                                    next_cursor:
                                        nextCursor,
                                }
                                : {}),
                        },
                    );

                const resources = (response.resources ??
                    []) as Array<{
                        asset_id?: string;
                    }>;

                const assetIds = resources
                    .map((resource) => resource.asset_id)
                    .filter(
                        (assetId): assetId is string =>
                            Boolean(assetId),
                    );

                for (
                    let i = 0;
                    i < assetIds.length;
                    i += 100
                ) {
                    const batch =
                        assetIds.slice(
                            i,
                            i + 100,
                        );

                    await cloudinary.api
                        .delete_resources_by_asset_ids(
                            batch,
                        );
                }

                nextCursor =
                    response.next_cursor;
            } while (nextCursor);
        } catch (error) {
            const httpCode =
                (
                    error as {
                        http_code?: number;
                    }
                )?.http_code;

            if (httpCode === 404) {
                folderExists = false;

                console.log(
                    `Cloudinary folder does not exist: ${folderPath}. Continuing deletion.`,
                );
            } else {
                throw error;
            }
        }

        // --------------------------------------------------
        // If the tenant folder does not exist,
        // try deleting assets by public ID prefix.
        //
        // This is useful for older tenants created
        // before Cloudinary folder creation was added.
        // --------------------------------------------------

        if (!folderExists) {
            const resourceTypes = [
                "image",
                "video",
                "raw",
            ] as const;

            for (const resourceType of resourceTypes) {
                try {
                    await cloudinary.api
                        .delete_resources_by_prefix(
                            `${folderPath}/`,
                            {
                                resource_type:
                                    resourceType,
                                type: "upload",
                            },
                        );
                } catch (error) {
                    console.warn(
                        `Could not delete ${resourceType} assets for ${folderPath}:`,
                        error,
                    );
                }
            }

            // Nothing else can be removed if
            // the parent folder itself doesn't exist.
            return;
        }
    }

    // --------------------------------------------------
    // 3. Fixed / legacy folder mode
    // --------------------------------------------------

    else if (folderMode === "fixed") {
        const resourceTypes = [
            "image",
            "video",
            "raw",
        ] as const;

        for (const resourceType of resourceTypes) {
            let nextCursor:
                | string
                | undefined;

            do {
                const response =
                    await cloudinary.api.resources({
                        resource_type:
                            resourceType,
                        type: "upload",
                        prefix:
                            `${folderPath}/`,
                        max_results: 500,
                        ...(nextCursor
                            ? {
                                next_cursor:
                                    nextCursor,
                            }
                            : {}),
                    });

                const assetIds =
                    (response.resources ?? [])
                        .map(
                            (resource: {
                                asset_id?: string;
                            }) =>
                                resource.asset_id,
                        )
                        .filter(
                            (
                                assetId:
                                    | string
                                    | undefined,
                            ): assetId is string =>
                                Boolean(assetId),
                        );

                for (
                    let i = 0;
                    i < assetIds.length;
                    i += 100
                ) {
                    const batch =
                        assetIds.slice(
                            i,
                            i + 100,
                        );

                    await cloudinary.api
                        .delete_resources_by_asset_ids(
                            batch,
                        );
                }

                nextCursor =
                    response.next_cursor;
            } while (nextCursor);
        }
    }

    // --------------------------------------------------
    // 4. Find subfolders
    // --------------------------------------------------

    let subfolders: Array<{
        path: string;
    }> = [];

    let folderCursor:
        | string
        | undefined;

    try {
        do {
            const response =
                await cloudinary.api.sub_folders(
                    folderPath,
                    {
                        max_results: 500,
                        ...(folderCursor
                            ? {
                                next_cursor:
                                    folderCursor,
                            }
                            : {}),
                    },
                );

            for (const folder of
                response.folders ?? []) {
                subfolders.push({
                    path: folder.path,
                });
            }

            folderCursor =
                response.next_cursor;
        } while (folderCursor);
    } catch (error) {
        const httpCode =
            (
                error as {
                    http_code?: number;
                }
            )?.http_code;

        if (httpCode === 404) {
            console.log(
                `Cloudinary folder does not exist: ${folderPath}`,
            );

            return;
        }

        throw error;
    }

    // --------------------------------------------------
    // 5. Delete subfolders first
    // --------------------------------------------------

    for (const folder of subfolders) {
        await deleteDynamicFolderTree(
            folder.path,
        );
    }

    // --------------------------------------------------
    // 6. Delete current folder
    // --------------------------------------------------

    try {
        await cloudinary.api.delete_folder(
            folderPath,
        );
    } catch (error) {
        const httpCode =
            (
                error as {
                    http_code?: number;
                }
            )?.http_code;

        // 404 means the folder is already gone.
        if (httpCode === 404) {
            console.log(
                `Cloudinary folder already does not exist: ${folderPath}`,
            );

            return;
        }

        console.warn(
            `Could not delete folder ${folderPath}:`,
            error,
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
    return new Promise(
        (resolve, reject) => {
            const uploadStream =
                cloudinary.uploader.upload_stream(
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
                                new Error(
                                    "Cloudinary upload returned no result.",
                                ),
                            );
                            return;
                        }

                        resolve({
                            secure_url:
                                result.secure_url,
                            public_id:
                                result.public_id,
                            resource_type:
                                result.resource_type,
                        });
                    },
                );

            uploadStream.end(buffer);
        },
    );
}

/**
 * Creates the main Cloudinary folder
 * for a tenant.
 */
export async function createTenantFolder(
    tenantId: string,
): Promise<void> {
    const tenantFolder =
        `OmneVu-BRSR/${tenantId}`;

    await cloudinary.api.create_folder(
        tenantFolder,
    );
}