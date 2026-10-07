import {
  useEffect,
  useState,
} from "react";

import {
  collection,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import {
  Pencil,
  Trash2,
  Save,
  X,
} from "lucide-react";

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
    energyAudit?: boolean;
  };
};

export default function BRSTenantManagement() {
  const {
    isSuperAdmin,
    loading: authLoading,
  } = useAuth();

  // =========================================================
  // TENANTS
  // =========================================================

  const [tenants, setTenants] =
    useState<Tenant[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  // =========================================================
  // CREATE ORGANIZATION
  // =========================================================

  const [creating, setCreating] =
    useState(false);

  const [tenantName, setTenantName] =
    useState("");

  const [tenantUrl, setTenantUrl] =
    useState("");

  const [appAdminName, setAppAdminName] =
    useState("");

  const [appAdminEmail, setAppAdminEmail] =
    useState("");

  // =========================================================
  // INLINE EDIT
  // =========================================================

  const [editingTenantId, setEditingTenantId] =
    useState<string | null>(null);

  const [editTenantName, setEditTenantName] =
    useState("");

  const [editTenantUrl, setEditTenantUrl] =
    useState("");

  const [savingTenant, setSavingTenant] =
    useState(false);

  // =========================================================
  // LOAD TENANTS
  // =========================================================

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

  // =========================================================
  // LOAD ON PAGE OPEN
  // =========================================================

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

  // =========================================================
  // CREATE ORGANIZATION
  // =========================================================

  const createTenant = async () => {
    const trimmedName =
      tenantName.trim();

    const trimmedUrl =
      tenantUrl.trim();

    const trimmedAppAdminName =
      appAdminName.trim();

    const trimmedAppAdminEmail =
      appAdminEmail
        .trim()
        .toLowerCase();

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
       * Generate unique tenant ID.
       */
      const tenantId = crypto.randomUUID();

      /*
       * Create Cloudinary tenant folder first.
       */
      const cloudinaryResponse = await fetch(
        "/brsr/tenant-management",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            tenantId,
          }),
        },
      );

      if (!cloudinaryResponse.ok) {
        const errorData =
          await cloudinaryResponse.json().catch(() => null);

        throw new Error(
          errorData?.error ||
          "Failed to create Cloudinary tenant folder.",
        );
      }

      /*
       * Create tenant document.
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
          tenantUrl: trimmedUrl || "",
          status: "active",
          applications: {
            brsr: true,
          },
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
      );

      /*
       * Create initial App Admin.
       */
      await addTenantUser(
        tenantId,
        {
          name:
            trimmedAppAdminName,

          email:
            trimmedAppAdminEmail,

          role:
            "AppAdmin",
        },
      );

      /*
       * Clear form.
       */
      setTenantName("");
      setTenantUrl("");
      setAppAdminName("");
      setAppAdminEmail("");

      /*
       * Refresh list.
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

  // =========================================================
  // OPEN INLINE EDIT
  // =========================================================

  const openTenantEdit = (
    tenant: Tenant,
  ) => {
    const tenantId =
      tenant.tenantId ||
      tenant.id;

    setEditingTenantId(
      tenantId,
    );

    setEditTenantName(
      tenant.tenantName ||
      "",
    );

    setEditTenantUrl(
      tenant.tenantUrl ||
      "",
    );

    setError(null);
  };

  // =========================================================
  // CLOSE INLINE EDIT
  // =========================================================

  const closeTenantEdit = () => {
    setEditingTenantId(null);

    setEditTenantName("");

    setEditTenantUrl("");
  };

  // =========================================================
  // SAVE ORGANIZATION CHANGES
  // =========================================================

  const saveTenantChanges = async (
    tenant: Tenant,
  ) => {
    const tenantId =
      tenant.tenantId ||
      tenant.id;

    const name =
      editTenantName.trim();

    const url =
      editTenantUrl.trim();

    if (!name) {
      setError(
        "Organization name cannot be empty.",
      );

      return;
    }

    try {
      setSavingTenant(true);
      setError(null);

      const tenantRef =
        doc(
          firestore,
          "Tenants",
          tenantId,
        );

      await updateDoc(
        tenantRef,
        {
          tenantName:
            name,

          tenantUrl:
            url,

          updatedAt:
            serverTimestamp(),
        },
      );

      /*
       * Update UI immediately.
       */
      setTenants(
        (current) =>
          current.map(
            (item) => {
              const itemId =
                item.tenantId ||
                item.id;

              if (
                itemId !==
                tenantId
              ) {
                return item;
              }

              return {
                ...item,

                tenantName:
                  name,

                tenantUrl:
                  url,
              };
            },
          ),
      );

      closeTenantEdit();
    } catch (err) {
      console.error(
        "Failed to update organization:",
        err,
      );

      setError(
        "Failed to update organization. Please try again.",
      );
    } finally {
      setSavingTenant(false);
    }
  };

  // =========================================================
  // DELETE / MARK TENANT FOR DELETION
  // =========================================================

  const deleteTenant = async (
    tenant: Tenant,
  ) => {
    const tenantId =
      tenant.tenantId ||
      tenant.id;

    const confirmed =
      window.confirm(
        `Are you sure you want to mark "${tenant.tenantName || "this organization"}" for deletion?`,
      );

    if (!confirmed) {
      return;
    }

    try {
      setError(null);

      const tenantRef =
        doc(
          firestore,
          "Tenants",
          tenantId,
        );

      await updateDoc(
        tenantRef,
        {
          status:
            "marked_for_deletion",

          updatedAt:
            serverTimestamp(),
        },
      );

      /*
       * Update UI without
       * reloading the entire page.
       */
      setTenants(
        (current) =>
          current.map(
            (item) => {
              const itemId =
                item.tenantId ||
                item.id;

              if (
                itemId !==
                tenantId
              ) {
                return item;
              }

              return {
                ...item,

                status:
                  "marked_for_deletion",
              };
            },
          ),
      );
    } catch (err) {
      console.error(
        "Failed to delete tenant:",
        err,
      );

      setError(
        "Failed to delete tenant. Please try again.",
      );
    }
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (
    authLoading ||
    loading
  ) {
    return (
      <div className="flex min-h-[400px] items-center justify-center bg-[#F7FAFC]">
        <div className="text-sm text-[#64748B]">
          Loading organizations...
        </div>
      </div>
    );
  }

  // =========================================================
  // ACCESS CONTROL
  // =========================================================

  if (!isSuperAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
          You do not have permission
          to manage BRSR
          organizations.
        </div>
      </div>
    );
  }

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="min-h-screen bg-[#F7FAFC] px-6 py-10">

      <div className="mx-auto max-w-7xl">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="mb-10 text-center">

          <div className="inline-flex items-center gap-2 rounded-full border border-[#D8EAF4] bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#3C9AC7] shadow-sm">

            <span className="h-1.5 w-1.5 rounded-full bg-[#3C9AC7]" />

            BRSR Platform

          </div>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[#071C2C]">

            Manage your{" "}

            <span className="text-[#3C9AC7]">
              organizations.
            </span>

          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[#64748B]">

            Create and manage organizations
            for BRSR reporting.

          </p>

        </div>


        {/* =================================================
            ERROR
        ================================================= */}

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">

            {error}

          </div>
        )}


        {/* =================================================
            CREATE ORGANIZATION
        ================================================= */}

        <div className="mb-10 overflow-hidden rounded-2xl border border-[#CFE3EF] bg-white shadow-[0_10px_30px_rgba(25,118,160,0.06)]">

          {/* Header */}

          <div className="border-b border-[#E3EEF4] bg-[#F5FAFD] px-7 py-6">

            <div className="flex items-start gap-4">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E4F3FA] text-[#3C9AC7]">

                <span className="text-2xl font-light">
                  +
                </span>

              </div>

              <div>

                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#3C9AC7]">

                  Start Here

                </p>

                <h2 className="mt-1 text-xl font-bold text-[#071C2C]">

                  Create a new organization

                </h2>

                <p className="mt-1 text-sm text-[#64748B]">

                  Create an organization and
                  assign its initial App Admin.

                </p>

              </div>

            </div>

          </div>


          {/* Form */}

          <div className="px-7 py-7">

            <div className="grid gap-5 md:grid-cols-2">

              {/* Organization Name */}

              <div>

                <label
                  htmlFor="tenant-name"
                  className="block text-sm font-semibold text-[#183247]"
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
                  className="mt-2 w-full rounded-xl border border-[#CFE3EF] bg-white px-4 py-3 text-sm text-[#183247] outline-none transition focus:border-[#3C9AC7] focus:ring-2 focus:ring-[#3C9AC7]/10"
                />

              </div>


              {/* Organization URL */}

              <div>

                <label
                  htmlFor="tenant-url"
                  className="block text-sm font-semibold text-[#183247]"
                >

                  Organization URL

                  <span className="ml-1 font-normal text-[#94A3B8]">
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
                  className="mt-2 w-full rounded-xl border border-[#CFE3EF] bg-white px-4 py-3 text-sm text-[#183247] outline-none transition focus:border-[#3C9AC7] focus:ring-2 focus:ring-[#3C9AC7]/10"
                />

              </div>


              {/* App Admin Name */}

              <div>

                <label
                  htmlFor="app-admin-name"
                  className="block text-sm font-semibold text-[#183247]"
                >

                  Initial App Admin Name

                </label>

                <input
                  id="app-admin-name"
                  type="text"
                  value={appAdminName}
                  onChange={(event) =>
                    setAppAdminName(
                      event.target.value,
                    )
                  }
                  placeholder="Enter App Admin name"
                  className="mt-2 w-full rounded-xl border border-[#CFE3EF] bg-white px-4 py-3 text-sm text-[#183247] outline-none transition focus:border-[#3C9AC7] focus:ring-2 focus:ring-[#3C9AC7]/10"
                />

              </div>


              {/* App Admin Email */}

              <div>

                <label
                  htmlFor="app-admin-email"
                  className="block text-sm font-semibold text-[#183247]"
                >

                  Initial App Admin Email

                </label>

                <input
                  id="app-admin-email"
                  type="email"
                  value={appAdminEmail}
                  onChange={(event) =>
                    setAppAdminEmail(
                      event.target.value,
                    )
                  }
                  placeholder="admin@example.com"
                  className="mt-2 w-full rounded-xl border border-[#CFE3EF] bg-white px-4 py-3 text-sm text-[#183247] outline-none transition focus:border-[#3C9AC7] focus:ring-2 focus:ring-[#3C9AC7]/10"
                />

              </div>

            </div>


            {/* Create */}

            <button
              type="button"
              onClick={
                createTenant
              }
              disabled={creating}
              className="mt-7 rounded-xl bg-[#082337] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0D3048] disabled:cursor-not-allowed disabled:opacity-50"
            >

              {creating
                ? "Creating Organization..."
                : "Create Organization"}

            </button>

          </div>

        </div>


        {/* =================================================
            BRSR ORGANIZATIONS
        ================================================= */}

        <div>

          {/* Section Header */}

          <div className="mb-5 flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E4F3FA] text-[#3C9AC7]">

              <span className="text-lg">
                ▦
              </span>

            </div>

            <div>

              <h2 className="text-xl font-bold text-[#071C2C]">

                BRSR Organizations

              </h2>

              <p className="mt-1 text-sm text-[#64748B]">

                Manage organizations registered
                on the BRSR platform.

              </p>

            </div>

          </div>


          {/* =================================================
              EMPTY STATE
          ================================================= */}

          {tenants.length === 0 ? (

            <div className="rounded-2xl border border-[#D6E7F0] bg-white p-10 text-center shadow-sm">

              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#E4F3FA] text-[#3C9AC7]">

                ▦

              </div>

              <h3 className="mt-4 font-semibold text-[#071C2C]">

                No BRSR organizations found

              </h3>

              <p className="mt-2 text-sm text-[#64748B]">

                Create your first organization
                above.

              </p>

            </div>

          ) : (

            /* =================================================
               ORGANIZATION LIST
            ================================================= */

            <div className="overflow-hidden rounded-2xl border border-[#D6E7F0] bg-white shadow-[0_4px_18px_rgba(15,70,100,0.05)]">

              {/* =================================================
                  TABLE HEADER
              ================================================= */}

              <div className="hidden grid-cols-[1.4fr_1.7fr_1.4fr_1fr_1.1fr_100px] gap-4 border-b border-[#DCE7EE] bg-[#F5FAFD] px-6 py-4 text-xs font-semibold uppercase tracking-wide text-[#64748B] lg:grid">

                <div>
                  Organization
                </div>

                <div>
                  Tenant ID
                </div>

                <div>
                  Organization URL
                </div>

                <div>
                  Applications
                </div>

                <div>
                  Status
                </div>

                <div className="text-right">
                  Manage
                </div>

              </div>


              {/* =================================================
                  ORGANIZATION ROWS
              ================================================= */}

              {tenants.map(
                (tenant) => {

                  const tenantId =
                    tenant.tenantId ||
                    tenant.id;

                  const isEditing =
                    editingTenantId ===
                    tenantId;

                  return (
                    <div
                      key={tenant.id}
                      className="border-b border-[#E5EDF2] last:border-b-0"
                    >

                      {/* =================================================
                          MAIN ROW
                      ================================================= */}

                      <div className="grid gap-4 px-6 py-5 lg:grid-cols-[1.4fr_1.7fr_1.4fr_1fr_1.1fr_100px] lg:items-center">

                        {/* Organization */}

                        <div>

                          <div className="font-semibold text-[#071C2C]">

                            {tenant.tenantName ||
                              "Unnamed Organization"}

                          </div>

                          <div className="mt-1 text-xs text-[#94A3B8] lg:hidden">

                            Organization

                          </div>

                        </div>


                        {/* Tenant ID */}

                        <div>

                          <div className="break-all font-mono text-xs text-[#78909C]">

                            {tenantId}

                          </div>

                        </div>


                        {/* URL */}

                        <div>

                          {tenant.tenantUrl ? (

                            <span className="break-all text-sm text-[#39708D]">

                              {tenant.tenantUrl}

                            </span>

                          ) : (

                            <span className="text-sm text-[#94A3B8]">
                              —
                            </span>

                          )}

                        </div>


                        {/* Applications */}

                        <div className="flex flex-wrap gap-2">

                          {tenant.applications
                            ?.brsr && (

                              <span className="rounded-md border border-[#8AC59D] bg-[#F6FCF8] px-2.5 py-1 text-xs font-medium text-[#23834B]">

                                BRSR

                              </span>

                            )}

                          {tenant.applications
                            ?.energyAudit && (

                              <span className="rounded-md border border-[#8AC59D] bg-[#F6FCF8] px-2.5 py-1 text-xs font-medium text-[#23834B]">

                                Energy Audit

                              </span>

                            )}

                          {!tenant
                            .applications
                            ?.brsr &&
                            !tenant
                              .applications
                              ?.energyAudit && (

                              <span className="text-sm text-[#94A3B8]">
                                —
                              </span>

                            )}

                        </div>


                        {/* Status */}

                        <div>

                          <span
                            className={
                              tenant.status ===
                                "marked_for_deletion"
                                ? "inline-flex rounded-full border border-[#F6C28B] bg-[#FFF8EF] px-3 py-1 text-xs font-semibold text-[#D97706]"
                                : "inline-flex rounded-full border border-[#CDE8D8] bg-[#F0FAF4] px-3 py-1 text-xs font-semibold text-[#23834B]"
                            }
                          >

                            {tenant.status ||
                              "active"}

                          </span>

                        </div>


                        {/* Manage */}

                        <div className="flex items-center justify-start gap-2 lg:justify-end">

                          {/* EDIT */}

                          <button
                            type="button"
                            title={
                              isEditing
                                ? "Close edit"
                                : "Edit organization"
                            }
                            onClick={() => {

                              if (
                                isEditing
                              ) {

                                closeTenantEdit();

                              } else {

                                openTenantEdit(
                                  tenant,
                                );

                              }

                            }}
                            className={
                              isEditing
                                ? "flex h-9 w-9 items-center justify-center rounded-lg border border-[#3C9AC7] bg-[#EAF6FB] text-[#3C9AC7] transition"
                                : "flex h-9 w-9 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#64748B] transition hover:border-[#3C9AC7] hover:bg-[#F4FBFE] hover:text-[#3C9AC7]"
                            }
                          >

                            {isEditing ? (
                              <X
                                size={17}
                              />
                            ) : (
                              <Pencil
                                size={16}
                              />
                            )}

                          </button>


                          {/* DELETE */}

                          <button
                            type="button"
                            title="Delete tenant"
                            onClick={() =>
                              deleteTenant(
                                tenant,
                              )
                            }
                            disabled={
                              tenant.status ===
                              "marked_for_deletion"
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#F1B8B8] bg-white text-[#D33A3A] transition hover:bg-[#FFF7F7] disabled:cursor-not-allowed disabled:opacity-40"
                          >

                            <Trash2
                              size={16}
                            />

                          </button>

                        </div>

                      </div>


                      {/* =================================================
                          INLINE EDIT SECTION
                      ================================================= */}

                      {isEditing && (

                        <div className="border-t border-[#DCE7EE] bg-[#F7FBFD] px-6 py-6">

                          <div className="mb-5">

                            <h3 className="text-base font-bold text-[#071C2C]">

                              Edit Organization

                            </h3>

                            <p className="mt-1 text-sm text-[#64748B]">

                              Update the organization
                              information below.

                            </p>

                          </div>


                          <div className="grid gap-5 md:grid-cols-2">

                            {/* Name */}

                            <div>

                              <label
                                htmlFor={`edit-name-${tenantId}`}
                                className="block text-sm font-semibold text-[#183247]"
                              >

                                Organization Name

                              </label>

                              <input
                                id={`edit-name-${tenantId}`}
                                type="text"
                                value={
                                  editTenantName
                                }
                                onChange={(
                                  event,
                                ) =>
                                  setEditTenantName(
                                    event
                                      .target
                                      .value,
                                  )
                                }
                                className="mt-2 w-full rounded-xl border border-[#CFE3EF] bg-white px-4 py-3 text-sm text-[#183247] outline-none transition focus:border-[#3C9AC7] focus:ring-2 focus:ring-[#3C9AC7]/10"
                              />

                            </div>


                            {/* URL */}

                            <div>

                              <label
                                htmlFor={`edit-url-${tenantId}`}
                                className="block text-sm font-semibold text-[#183247]"
                              >

                                Organization URL

                              </label>

                              <input
                                id={`edit-url-${tenantId}`}
                                type="text"
                                value={
                                  editTenantUrl
                                }
                                onChange={(
                                  event,
                                ) =>
                                  setEditTenantUrl(
                                    event
                                      .target
                                      .value,
                                  )
                                }
                                placeholder="https://example.com"
                                className="mt-2 w-full rounded-xl border border-[#CFE3EF] bg-white px-4 py-3 text-sm text-[#183247] outline-none transition focus:border-[#3C9AC7] focus:ring-2 focus:ring-[#3C9AC7]/10"
                              />

                            </div>

                          </div>


                          {/* Save / Cancel */}

                          <div className="mt-5 flex gap-3">

                            <button
                              type="button"
                              onClick={() =>
                                saveTenantChanges(
                                  tenant,
                                )
                              }
                              disabled={
                                savingTenant
                              }
                              className="inline-flex items-center gap-2 rounded-lg bg-[#082337] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0D3048] disabled:cursor-not-allowed disabled:opacity-50"
                            >

                              <Save
                                size={16}
                              />

                              {savingTenant
                                ? "Saving..."
                                : "Save Changes"}

                            </button>


                            <button
                              type="button"
                              onClick={
                                closeTenantEdit
                              }
                              disabled={
                                savingTenant
                              }
                              className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-semibold text-[#475569] transition hover:bg-[#F8FAFC]"
                            >

                              <X
                                size={16}
                              />

                              Cancel

                            </button>

                          </div>

                        </div>

                      )}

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