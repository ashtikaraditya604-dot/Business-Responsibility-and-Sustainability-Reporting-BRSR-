import { createSign, timingSafeEqual } from "node:crypto";
import { Buffer } from "node:buffer";
import process from "node:process";

export type CcsTenant = Record<string, unknown> & {
  id?: unknown;
  tenantId?: unknown;
  tenantName?: unknown;
  name?: unknown;
  updatedAt?: unknown;
};

type ServiceAccount = {
  project_id: string;
  client_email: string;
  private_key: string;
};

type FirestoreValue = Record<string, any>;

let cachedAccessToken: { value: string; expiresAt: number } | undefined;

const fail = (status: number, code: string, message: string) =>
  Response.json({ success: false, code, message }, { status });

function matchesSecret(received: string | null, expected: string | undefined): boolean {
  if (!received || !expected) return false;
  const actualBuffer = Buffer.from(received);
  const expectedBuffer = Buffer.from(expected);
  return actualBuffer.length === expectedBuffer.length && timingSafeEqual(actualBuffer, expectedBuffer);
}

export function authorizeCcs(request: Request): Response | null {
  const integrationToken = request.headers.get("x-integration-token");
  const manifestSecret = request.headers.get("x-ccs-manifest-secret");
  const validToken = [
    process.env["CCS_INTEGRATION_TOKEN"],
    process.env["BRSR_INTEGRATION_TOKEN"],
    process.env["WMS_INTEGRATION_TOKEN"],
  ].some((secret) => matchesSecret(integrationToken, secret));
  const validManifestSecret = [
    process.env["CCS_MANIFEST_SECRET"],
    process.env["BRSR_CCS_MANIFEST_SECRET"],
  ].some((secret) => matchesSecret(manifestSecret, secret));

  return validToken || validManifestSecret
    ? null
    : fail(401, "unauthenticated", "A valid CCS integration credential is required.");
}

function getServiceAccount(): ServiceAccount {
  const raw = process.env["FIREBASE_SERVICE_ACCOUNT_JSON"];
  if (!raw) throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON is not configured.");
  const account = JSON.parse(raw) as Partial<ServiceAccount>;
  if (!account.project_id || !account.client_email || !account.private_key) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON is incomplete.");
  }
  return account as ServiceAccount;
}

async function getAccessToken(account: ServiceAccount): Promise<string> {
  if (cachedAccessToken && cachedAccessToken.expiresAt > Date.now() + 60_000) {
    return cachedAccessToken.value;
  }

  const issuedAt = Math.floor(Date.now() / 1000);
  const base64url = (text: string) => Buffer.from(text).toString("base64url");
  const jwtHeader = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const jwtClaim = base64url(JSON.stringify({
    iss: account.client_email,
    scope: "https://www.googleapis.com/auth/datastore",
    aud: "https://oauth2.googleapis.com/token",
    iat: issuedAt,
    exp: issuedAt + 3600,
  }));
  const unsignedJwt = `${jwtHeader}.${jwtClaim}`;
  const signer = createSign("RSA-SHA256");
  signer.update(unsignedJwt);
  signer.end();
  const assertion = `${unsignedJwt}.${signer.sign(account.private_key).toString("base64url")}`;

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  const result = await response.json() as { access_token?: string; expires_in?: number };
  if (!response.ok || !result.access_token) throw new Error("Google token request failed.");
  cachedAccessToken = {
    value: result.access_token,
    expiresAt: Date.now() + (result.expires_in ?? 3600) * 1000,
  };
  return cachedAccessToken.value;
}

async function firestoreRequest(path: string, init?: RequestInit): Promise<Response> {
  const account = getServiceAccount();
  const token = await getAccessToken(account);
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(account.project_id)}/databases/(default)/documents`;
  return fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
      ...init?.headers,
    },
  });
}

function toFirestoreValue(value: unknown): FirestoreValue {
  if (value === null || value === undefined) return { nullValue: null };
  if (value instanceof Date) return { timestampValue: value.toISOString() };
  if (typeof value === "string") return { stringValue: value };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "number") {
    return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  }
  if (Array.isArray(value)) return { arrayValue: { values: value.map(toFirestoreValue) } };
  if (typeof value === "object") {
    return {
      mapValue: {
        fields: Object.fromEntries(
          Object.entries(value).map(([key, child]) => [key, toFirestoreValue(child)]),
        ),
      },
    };
  }
  return { nullValue: null };
}

function fromFirestoreValue(value: FirestoreValue): unknown {
  if ("stringValue" in value) return value["stringValue"];
  if ("integerValue" in value) return Number(value["integerValue"]);
  if ("doubleValue" in value) return value["doubleValue"];
  if ("booleanValue" in value) return value["booleanValue"];
  if ("timestampValue" in value) return value["timestampValue"];
  if ("nullValue" in value) return null;
  if (value["arrayValue"]) return (value["arrayValue"]["values"] ?? []).map(fromFirestoreValue);
  if (value["mapValue"]) return fromFirestoreFields(value["mapValue"]["fields"] ?? {});
  return undefined;
}

function fromFirestoreFields(fields: Record<string, FirestoreValue>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, fromFirestoreValue(value)]));
}

function docIdFromName(name: string): string {
  return name.split("/").at(-1) ?? "";
}

export async function getCcsTenant(tenantId: string): Promise<Record<string, unknown> | null> {
  const response = await firestoreRequest(`/Tenants/${encodeURIComponent(tenantId)}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Firestore tenant read failed (${response.status}).`);
  const document = await response.json() as { name: string; fields?: Record<string, FirestoreValue> };
  return { id: docIdFromName(document.name), ...fromFirestoreFields(document.fields ?? {}) };
}

export async function listCcsTenants(): Promise<Array<Record<string, unknown>>> {
  const tenants: Array<Record<string, unknown>> = [];
  let pageToken: string | undefined;
  do {
    const query = new URLSearchParams({ pageSize: "1000" });
    if (pageToken) query.set("pageToken", pageToken);
    const response = await firestoreRequest(`/Tenants?${query.toString()}`);
    if (!response.ok) throw new Error(`Firestore tenant list failed (${response.status}).`);
    const result = await response.json() as {
      documents?: Array<{ name: string; fields?: Record<string, FirestoreValue> }>;
      nextPageToken?: string;
    };
    for (const document of result.documents ?? []) {
      tenants.push({ id: docIdFromName(document.name), ...fromFirestoreFields(document.fields ?? {}) });
    }
    pageToken = result.nextPageToken;
  } while (pageToken);
  return tenants;
}

export async function upsertCcsTenant(input: CcsTenant): Promise<{
  created: boolean;
  tenant: Record<string, unknown>;
}> {
  const tenantId = input.tenantId ?? input.id;
  const tenantName = input.tenantName ?? input.name;
  if (typeof tenantId !== "string" || !tenantId.trim() || tenantId.length > 128) {
    throw Object.assign(new Error("tenantId is required."), { status: 400 });
  }
  if (typeof tenantName !== "string" || !tenantName.trim()) {
    throw Object.assign(new Error("tenantName is required."), { status: 400 });
  }

  const id = tenantId.trim();
  const existing = await getCcsTenant(id);
  const { id: _id, action: _action, ...fieldsFromCcs } = input;
  const tenant = {
    ...fieldsFromCcs,
    tenantId: id,
    tenantName: tenantName.trim(),
    tenantUrl: typeof input["tenantUrl"] === "string" ? input["tenantUrl"] : "",
    status: typeof input["status"] === "string" ? input["status"] : existing?.["status"] ?? "active",
    applications: {
      ...((input["applications"] ?? existing?.["applications"] ?? {}) as Record<string, unknown>),
      brsr: true,
    },
    createdAt: existing?.["createdAt"] ?? new Date(),
    updatedAt: new Date(),
  };
  const fields = Object.fromEntries(
    Object.entries(tenant).map(([key, value]) => [key, toFirestoreValue(value)]),
  );
  const updateMask = Object.keys(fields)
    .map((field) => `updateMask.fieldPaths=${encodeURIComponent(field)}`)
    .join("&");
  const response = await firestoreRequest(
    `/Tenants/${encodeURIComponent(id)}?${updateMask}`,
    { method: "PATCH", body: JSON.stringify({ fields }) },
  );
  if (!response.ok) throw new Error(`Firestore tenant write failed (${response.status}).`);
  return { created: !existing, tenant: { ...tenant, id } };
}

export function errorResponse(error: unknown, route: string): Response {
  const err = error as { status?: number; message?: string; code?: string };
  const status = err.status ?? 500;
  if (status >= 500) console.error(`[ccs-tenant-sync] ${route} failed:`, error);
  return fail(
    status,
    err.code ?? (status === 400 ? "invalid-argument" : "internal"),
    status >= 500 ? "Unexpected error." : err.message ?? "Invalid request.",
  );
}

export function encodeTenantCursor(value: { id: string; updatedAt?: string }): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

export function decodeTenantCursor(value: string): { id: string; updatedAt?: string } {
  try {
    const decoded = JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as {
      id?: unknown;
      updatedAt?: unknown;
    };
    if (typeof decoded.id !== "string" || !decoded.id) throw new Error("bad cursor");
    if (decoded.updatedAt !== undefined && typeof decoded.updatedAt !== "string") throw new Error("bad cursor");
    return decoded.updatedAt === undefined
      ? { id: decoded.id }
      : { id: decoded.id, updatedAt: decoded.updatedAt };
  } catch {
    throw Object.assign(new Error("cursor is invalid."), { status: 400 });
  }
}

export { fail as ccsFail };
     