import {
  useEffect,
  useState,
} from "react";

import {
  collection,
  getDocs,
  doc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import {
  firestore,
} from "@/lib/firebase.config";

import {
  useAuth,
} from "@/context/AuthContext";

import {
  addTenantUser,
} from "@/lib/brsrFirestore";

type Tenant = {
  id: string;
  tenantId?: string;
  tenantName?: string;
  tenantUrl?: string;
  status?: string;
  applications?: {
    brsr?: boolean;
  };
};

export default function BRSTenantManagement() {
  const {
    isSuperAdmin,
    loading: authLoading,
  } = useAuth();

  const [tenants, setTenants] =
    useState<Tenant[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [creating, setCreating] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [tenantName, setTenantName] =
    useState("");

  const [tenantUrl, setTenantUrl] =
    useState("");

  const [appAdminName, setAppAdminName] =
    useState("");

  const [appAdminEmail, setAppAdminEmail] =
    useState("");

  const loadTenants = async () => {
    try {
      setLoading(true);
      setError(null);

      const snapshot =
        await getDocs(
          collection(
            firestore,
            "Tenants",
          ),
        );

      const tenantList =
        snapshot.docs
          .map((item) => ({
            id: item.id,
            ...(item.data() as Omit<
              Tenant,
              "id"
            >),
          }))
          .filter(
            (tenant) =>
              tenant.status !==
              "inactive" &&
              tenant.applications?.brsr !==
              false,
          );

      setTenants(tenantList);
    } catch (err) {
      console.error(
        "Failed to load BRSR tenants:",
        err,
      );

      setError(
        "Failed to load organizations.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (
      !authLoading &&
      isSuperAdmin
    ) {
      void loadTenants();
    }
  }, [
    authLoading,
    isSuperAdmin,
  ]);

  const createTenant = async () => {
    const trimmedName =
      tenantName.trim();

    const trimmedUrl =
      tenantUrl.trim();

      const trimmedAppAdminName =
  appAdminName.trim();

const trimmedAppAdminEmail =
  appAdminEmail.trim().toLowerCase();

    if (!trimmedName) {
      setError(
        "Please enter an organization name.",
      );
      return;
    }

    if (!trimmedAppAdminName) {
  setError(
    "Please enter the App Admin name.",
  );
  return;
}

if (!trimmedAppAdminEmail) {
  setError(
    "Please enter the App Admin email.",
  );
  return;
}

    try {
      setCreating(true);
      setError(null);

      /*
       * Generate a permanent unique tenant ID.
       */
      const tenantId =
        crypto.randomUUID();

      /*
       * Tenant master document:
       *
       * Tenants/{tenantId}
       */
      const tenantRef = doc(
        firestore,
        "Tenants",
        tenantId,
      );

      await setDoc(
        tenantRef,
        {
          tenantId,
          tenantName: trimmedName,
          tenantUrl:
            trimmedUrl || "",
          status: "active",

          applications: {
            brsr: true,
          },

          createdAt:
            serverTimestamp(),

          updatedAt:
            serverTimestamp(),
        },
      );

      await addTenantUser(tenantId, {
  name: trimmedAppAdminName,
  email: trimmedAppAdminEmail,
  role: "AppAdmin",
});

      /*
       * Clear form.
       */
      setTenantName("");
      setTenantUrl("");

      setAppAdminName("");
setAppAdminEmail("");

      /*
       * Reload tenant list.
       */
      await loadTenants();
    } catch (err) {
      console.error(
        "Failed to create BRSR tenant:",
        err,
      );

      setError(
        "Failed to create organization. Please try again.",
      );
    } finally {
      setCreating(false);
    }
  };

  const selectTenant = (
    tenant: Tenant,
  ) => {
    const tenantId =
      tenant.tenantId ||
      tenant.id;

    sessionStorage.setItem(
      "activeTenantLoginId",
      tenantId,
    );

    sessionStorage.setItem(
      "activeTenantName",
      tenant.tenantName || "",
    );

    /*
     * Prevent a report belonging to
     * another tenant from being reopened.
     */
    localStorage.removeItem(
      "brsr-report-id",
    );

    window.location.href =
      "/brsr/create-report";
  };

  if (
    authLoading ||
    loading
  ) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-sm text-[#6B6480]">
          Loading organizations...
        </div>
      </div>
    );
  }

  if (!isSuperAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
          You do not have permission to
          manage BRSR tenants.
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white px-6 py-12">
      <div className="mx-auto max-w-5xl">

        {/* Header */}

        <div className="mb-8">
          <div className="text-sm font-semibold uppercase tracking-[0.12em] text-[#7C3AED]">
            BRSR Platform
          </div>

          <h1 className="mt-2 text-3xl font-extrabold text-[#1A0F2E]">
            Tenant Management
          </h1>

          <p className="mt-2 text-[#6B6480]">
            Create and select organizations for
            BRSR reporting.
          </p>
        </div>


        {/* Error */}

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}


        {/* Create Tenant */}

        <div
          className="mb-10 rounded-2xl bg-white p-6"
          style={{
            border:
              "1px solid #ECE9F4",
            boxShadow:
              "0 10px 30px rgba(124,58,237,0.08)",
          }}
        >
          <h2 className="text-xl font-bold text-[#1A0F2E]">
            Create Organization
          </h2>

          <p className="mt-1 text-sm text-[#6B6480]">
            Create a new organization that can
            use the BRSR platform.
          </p>


          <div className="mt-6 grid gap-5 md:grid-cols-2">

            {/* Organization Name */}

            <div>
              <label
                htmlFor="tenant-name"
                className="block text-sm font-semibold text-[#1A0F2E]"
              >
                Organization Name
              </label>

              <input
                id="tenant-name"
                type="text"
                value={tenantName}
                onChange={(event) =>
                  setTenantName(
                    event.target.value,
                  )
                }
                placeholder="Enter organization name"
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none"
                style={{
                  borderColor:
                    "#ECE9F4",
                  color:
                    "#1A0F2E",
                }}
              />
            </div>


            {/* Organization URL */}

            <div>
              <label
                htmlFor="tenant-url"
                className="block text-sm font-semibold text-[#1A0F2E]"
              >
                Organization URL
                <span className="ml-1 font-normal text-[#8A8399]">
                  (Optional)
                </span>
              </label>

              <input
                id="tenant-url"
                type="text"
                value={tenantUrl}
                onChange={(event) =>
                  setTenantUrl(
                    event.target.value,
                  )
                }
                placeholder="https://example.com"
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none"
                style={{
                  borderColor:
                    "#ECE9F4",
                  color:
                    "#1A0F2E",
                }}
              />
            </div>

            {/* Initial App Admin Name */}

<div>
  <label
    htmlFor="app-admin-name"
    className="block text-sm font-semibold text-[#1A0F2E]"
  >
    Initial App Admin Name
  </label>

  <input
    id="app-admin-name"
    type="text"
    value={appAdminName}
    onChange={(event) =>
      setAppAdminName(event.target.value)
    }
    placeholder="Enter App Admin name"
    className="mt-2 w-full rounded-xl border px-4 py-3 outline-none"
    style={{
      borderColor: "#ECE9F4",
      color: "#1A0F2E",
    }}
  />
</div>

{/* Initial App Admin Email */}

<div>
  <label
    htmlFor="app-admin-email"
    className="block text-sm font-semibold text-[#1A0F2E]"
  >
    Initial App Admin Email
  </label>

  <input
    id="app-admin-email"
    type="email"
    value={appAdminEmail}
    onChange={(event) =>
      setAppAdminEmail(event.target.value)
    }
    placeholder="admin@example.com"
    className="mt-2 w-full rounded-xl border px-4 py-3 outline-none"
    style={{
      borderColor: "#ECE9F4",
      color: "#1A0F2E",
    }}
  />
</div>

          </div>


          <button
            type="button"
            onClick={createTenant}
            disabled={creating}
            className="mt-6 rounded-xl px-6 py-3 font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-50"
            style={{
              background:
                "linear-gradient(135deg, #A78BFA 0%, #7C3AED 100%)",
              boxShadow:
                "0 8px 20px rgba(124,58,237,0.20)",
            }}
          >
            {creating
              ? "Creating Organization..."
              : "Create Organization"}
          </button>
        </div>


        {/* Organizations */}

        <div>
          <div className="mb-4">
            <h2 className="text-xl font-bold text-[#1A0F2E]">
              BRSR Organizations
            </h2>

            <p className="mt-1 text-sm text-[#6B6480]">
              Select an organization to manage
              its BRSR reports.
            </p>
          </div>


          {tenants.length === 0 ? (
            <div className="rounded-2xl border border-[#ECE9F4] p-8 text-center">
              <h2 className="font-semibold text-[#1A0F2E]">
                No BRSR organizations found
              </h2>

              <p className="mt-2 text-sm text-[#6B6480]">
                Create your first organization
                above.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">

              {tenants.map(
                (tenant) => {
                  const currentTenantId =
                    tenant.tenantId ||
                    tenant.id;

                  return (
                    <div
                      key={
                        tenant.id
                      }
                      className="rounded-2xl border border-[#ECE9F4] bg-white p-6 shadow-sm"
                    >

                      <div className="flex items-start justify-between gap-4">

                        <div>
                          <h2 className="text-lg font-bold text-[#1A0F2E]">
                            {tenant.tenantName ||
                              "Unnamed Organization"}
                          </h2>

                          <p className="mt-1 font-mono text-xs text-[#8A8399]">
                            {currentTenantId}
                          </p>
                        </div>

                        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                          {tenant.status ||
                            "active"}
                        </span>

                      </div>


                      {tenant.tenantUrl && (
                        <p className="mt-3 truncate text-sm text-[#6B6480]">
                          {tenant.tenantUrl}
                        </p>
                      )}


                      <button
                        type="button"
                        onClick={() =>
                          selectTenant(
                            tenant,
                          )
                        }
                        className="mt-6 w-full rounded-xl px-4 py-3 font-semibold text-white"
                        style={{
                          background:
                            "linear-gradient(135deg, #A78BFA 0%, #7C3AED 100%)",
                        }}
                      >
                        Select Organization
                      </button>

                    </div>
                  );
                },
              )}

            </div>
          )}

        </div>

      </div>
    </div>
  );
}