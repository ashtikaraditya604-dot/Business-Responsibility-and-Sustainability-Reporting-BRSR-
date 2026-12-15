const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
const firebaseApiKey = import.meta.env.VITE_FIREBASE_API_KEY;
const superAdminEmails = [
  import.meta.env.VITE_BRSR_ADMIN_EMAIL1,
  import.meta.env.VITE_BRSR_ADMIN_EMAIL2,
  import.meta.env.VITE_BRSR_ADMIN_EMAIL3,
].flatMap((email) => (email?.trim() ? [email.trim().toLowerCase()] : []));

export async function handleTenantPurge(request: Request): Promise<Response> {
  const origin = request.headers.get("Origin");
  const allowedOrigins = [
    new URL(request.url).origin,
    `https://${projectId}.web.app`,
    `https://${projectId}.firebaseapp.com`,
    ...(process.env["BRSR_TENANT_PURGE_ORIGINS"] ?? "").split(",").map((entry) => entry.trim()),
  ];
  const headers = new Headers({ Vary: "Origin", "Cache-Control": "no-store" });
  const json = (body: { success: true } | { error: string }, status = 200) =>
    Response.json(body, { status, headers });

  if (origin && !allowedOrigins.includes(origin)) {
    return json({ error: "This website is not authorized to call the tenant purge server." }, 403);
  }
  if (origin) headers.set("Access-Control-Allow-Origin", origin);
  if (request.method === "OPTIONS") {
    headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Authorization, Content-Type");
    return new Response(null, { status: 204, headers });
  }
  const idToken = /^Bearer (\S+)$/i.exec(request.headers.get("Authorization") ?? "")?.[1];
  if (!idToken) return json({ error: "Sign in again to permanently delete a tenant." }, 401);

  const body = (await request.json().catch(() => null)) as { tenantId?: unknown } | null;
  const tenantId = body?.tenantId;
  if (
    typeof tenantId !== "string" ||
    !tenantId.trim() ||
    tenantId === "." ||
    tenantId === ".." ||
    /[\\/]/.test(tenantId)
  ) {
    return json({ error: "A valid tenant ID is required." }, 400);
  }

  if (!projectId || !firebaseApiKey || !superAdminEmails.length) {
    return json({ error: "The tenant purge server is missing its Firebase configuration." }, 503);
  }

  try {
    const accountResponse = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
        signal: AbortSignal.timeout(10_000),
      },
    );
    if ([400, 401].includes(accountResponse.status)) {
      return json({ error: "Sign in again to permanently delete a tenant." }, 401);
    }
    if (!accountResponse.ok) throw new Error(`Firebase Auth returned ${accountResponse.status}`);

    const { users } = (await accountResponse.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean; disabled?: boolean }>;
    };
    const user = users?.[0];
    if (
      !user?.emailVerified ||
      user.disabled ||
      !superAdminEmails.includes(user.email?.trim().toLowerCase() ?? "")
    ) {
      return json({ error: "A verified BRSR super admin account is required." }, 403);
    }

    const tenantResponse = await fetch(
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/Tenants/${encodeURIComponent(tenantId)}?mask.fieldPaths=status`,
      { headers: { Authorization: `Bearer ${idToken}` }, signal: AbortSignal.timeout(10_000) },
    );
    if (tenantResponse.status === 404) return json({ error: "This tenant no longer exists." }, 404);
    if (tenantResponse.status === 403)
      return json({ error: "You do not have access to this tenant." }, 403);
    if (!tenantResponse.ok) throw new Error(`Firestore returned ${tenantResponse.status}`);

    const tenant = (await tenantResponse.json()) as {
      fields?: { status?: { stringValue?: string } };
    };
    if (tenant.fields?.status?.stringValue !== "marked_for_deletion") {
      return json({ error: "Mark this tenant for deletion before purging it." }, 409);
    }

    const { deleteDynamicFolderTree, isCloudinaryRateLimitError } =
      await import("./cloudinary.server");
    try {
      await deleteDynamicFolderTree(`OmneVu-BRSR/v1/${tenantId}`);
    } catch (error) {
      if (isCloudinaryRateLimitError(error)) {
        return json(
          { error: "Cloudinary reached its hourly limit. Try again after the limit resets." },
          429,
        );
      }
      throw error;
    }
    return json({ success: true });
  } catch (error) {
    console.error("Tenant file cleanup failed:", error);
    return json({ error: "Could not finish the tenant’s file cleanup. Try again shortly." }, 502);
  }
}
