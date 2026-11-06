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

import { firestore } from "@/lib/firebase.config";
import { useAuth } from "@/context/AuthContext";
import { addTenantUser } from "@/lib/brsrFirestore";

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

  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // =========================================================
  // CREATE ORGANIZATION
  // =========================================================

  const [creating, setCreating] = useState(false);

  const [tenantName, setTenantName] = useState("");
  const [tenantUrl, setTenantUrl] = useState("");
  const [appAdminName, setAppAdminName] = useState("");
  const [appAdminEmail, setAppAdminEmail] = useState("");
  const [appAdminPhone, setAppAdminPhone] = useState("");

  // =========================================================
  // INLINE EDIT
  // =========================================================

  const [editingTenantId, setEditingTenantId] =
    useState<string | null>(null);

  const [editTenantName, setEditTenantName] = useState("");
  const [editTenantUrl, setEditTenantUrl] = useState("");
  const [savingTenant, setSavingTenant] = useState(false);

  // =========================================================
  // LOAD TENANTS
  // =========================================================

  const loadTenants = async () => {
    try {
      setLoading(true);
      setError(null);

      const snapshot = await getDocs(
        collection(firestore, "Tenants"),
      );

      const tenantList = snapshot.docs
        .map((item) => ({
          id: item.id,
          ...(item.data() as Omit<Tenant, "id">),
        }))
        .filter(
          (tenant) =>
            tenant.status !== "inactive" &&
            tenant.applications?.brsr !== false,
        );

      setTenants(tenantList);
    } catch (err) {
      console.error(
        "Failed to load BRSR tenants:",
        err,
      );

      setError("Failed to load organizations.");
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // LOAD ON PAGE OPEN
  // =========================================================

  useEffect(() => {
    if (!authLoading && isSuperAdmin) {
      void loadTenants();
    }
  }, [authLoading, isSuperAdmin]);

  // =========================================================
  // CREATE ORGANIZATION
  // =========================================================

  const createTenant = async () => {
    const trimmedName = tenantName.trim();
    const trimmedUrl = tenantUrl.trim();
    const trimmedAppAdminName = appAdminName.trim();
    const trimmedAppAdminEmail = appAdminEmail
      .trim()
      .toLowerCase();
    const trimmedAppAdminPhone = appAdminPhone.trim();

    if (!trimmedName) {
      setError("Please enter an organization name.");
      return;
    }

    if (!trimmedAppAdminName) {
      setError("Please enter the App Admin name.");
      return;
    }

    if (!trimmedAppAdminEmail) {
      setError("Please enter the App Admin email.");
      return;
    }

    if (!trimmedAppAdminPhone) {
  setError("Please enter the App Admin phone number.");
  return;
}

const phoneDigits = trimmedAppAdminPhone.replace(/\D/g, "");

if (phoneDigits.length < 7 || phoneDigits.length > 15) {
  setError("Please enter a valid phone number.");
  return;
}

    try {
      setCreating(true);
      setError(null);

      // Generate unique tenant ID
      const tenantId = crypto.randomUUID();

      // Create Cloudinary tenant folder first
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
          await cloudinaryResponse
            .json()
            .catch(() => null);

        throw new Error(
          errorData?.error ||
            "Failed to create Cloudinary tenant folder.",
        );
      }

      // Create tenant document
      const tenantRef = doc(
        firestore,
        "Tenants",
        tenantId,
      );

      await setDoc(tenantRef, {
        tenantId,
        tenantName: trimmedName,
        tenantUrl: trimmedUrl || "",
        status: "active",

        applications: {
          brsr: true,
        },

        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Create initial App Admin
      await addTenantUser(tenantId, {
  name: trimmedAppAdminName,
  email: trimmedAppAdminEmail,
  phone: trimmedAppAdminPhone,
  role: "AppAdmin",
});

      // Clear form
      setTenantName("");
      setTenantUrl("");
      setAppAdminName("");
      setAppAdminEmail("");
      setAppAdminPhone("");

      // Refresh list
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

  const openTenantEdit = (tenant: Tenant) => {
    const tenantId =
      tenant.tenantId || tenant.id;

    setEditingTenantId(tenantId);

    setEditTenantName(
      tenant.tenantName || "",
    );

    setEditTenantUrl(
      tenant.tenantUrl || "",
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
      tenant.tenantId || tenant.id;

    const name = editTenantName.trim();
    const url = editTenantUrl.trim();

    if (!name) {
      setError(
        "Organization name cannot be empty.",
      );
      return;
    }

    try {
      setSavingTenant(true);
      setError(null);

      const tenantRef = doc(
        firestore,
        "Tenants",
        tenantId,
      );

      await updateDoc(tenantRef, {
        tenantName: name,
        tenantUrl: url,
        updatedAt: serverTimestamp(),
      });

      // Update UI immediately
      setTenants((current) =>
        current.map((item) => {
          const itemId =
            item.tenantId || item.id;

          if (itemId !== tenantId) {
            return item;
          }

          return {
            ...item,
            tenantName: name,
            tenantUrl: url,
          };
        }),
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
      tenant.tenantId || tenant.id;

    const confirmed = window.confirm(
      `Are you sure you want to mark "${tenant.tenantName || "this organization"}" for deletion?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setError(null);

      const tenantRef = doc(
        firestore,
        "Tenants",
        tenantId,
      );

      await updateDoc(tenantRef, {
        status: "marked_for_deletion",
        updatedAt: serverTimestamp(),
      });

      // Update UI without reloading the entire page
      setTenants((current) =>
        current.map((item) => {
          const itemId =
            item.tenantId || item.id;

          if (itemId !== tenantId) {
            return item;
          }

          return {
            ...item,
            status: "marked_for_deletion",
          };
        }),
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

  if (authLoading || loading) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F4F3EF]">

        {/* Grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.45]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(6,28,43,0.065) 1px, transparent 1px), linear-gradient(90deg, rgba(6,28,43,0.065) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />

        <div className="relative z-10 text-sm text-[#64748B]">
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
      <div className="relative min-h-screen overflow-hidden bg-[#F4F3EF] px-6 py-16">

        <div
          className="pointer-events-none absolute inset-0 opacity-[0.42]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(6,28,43,0.065) 1px, transparent 1px), linear-gradient(90deg, rgba(6,28,43,0.065) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />

        <div className="relative z-10 mx-auto max-w-2xl">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
            You do not have permission to manage BRSR
            organizations.
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F3EF] px-5 py-10 sm:px-6 lg:px-8">

      {/* =====================================================
          PAGE BACKGROUND
      ===================================================== */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">

        {/* Visible technical grid */}
        <div
          className="absolute inset-0 opacity-[0.48]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(6,28,43,0.065) 1px, transparent 1px), linear-gradient(90deg, rgba(6,28,43,0.065) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />

        {/* Secondary grid */}
        <div
          className="absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(53,166,216,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(53,166,216,0.10) 1px, transparent 1px)",
            backgroundSize: "112px 112px",
          }}
        />

        {/* =================================================
            TOP RIGHT RINGS
        ================================================= */}

        <div className="absolute -right-[210px] -top-[210px] h-[570px] w-[570px] rounded-full border border-[#B9DCEB]/70" />

        <div className="absolute -right-[145px] -top-[145px] h-[440px] w-[440px] rounded-full border-[24px] border-[#DCEEF4]/75" />

        <div className="absolute -right-[90px] -top-[90px] h-[330px] w-[330px] rounded-full border border-[#C5E3EE]/80" />

        {/* =================================================
            BOTTOM LEFT RINGS
        ================================================= */}

        <div className="absolute -bottom-[280px] -left-[250px] h-[600px] w-[600px] rounded-full border border-[#C5E3EE]/65" />

        <div className="absolute -bottom-[220px] -left-[190px] h-[460px] w-[460px] rounded-full border-[22px] border-[#E1F0F5]/85" />

      </div>

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <div className="relative z-10 mx-auto max-w-7xl">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="mb-10 text-center">

          <div className="inline-flex items-center gap-2 rounded-full border border-[#C8DDE7] bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#319BCB] shadow-[0_3px_12px_rgba(6,28,43,0.06)]">

            <span className="h-1.5 w-1.5 rounded-full bg-[#35A6D8]" />

            BRSR Platform

          </div>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[#061C2B] sm:text-5xl">

            Manage your{" "}

            <span className="text-[#319BCB]">
              organizations.
            </span>

          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[#647D8C]">

            Create and manage organizations
            for BRSR reporting.

          </p>

          {/* Small feature pills */}

          <div className="mt-5 flex flex-wrap justify-center gap-2">

            <span className="rounded-full border border-[#D2E5ED] bg-[#F5FAFC] px-3 py-1.5 text-[10px] font-medium text-[#397A9B]">
              Structured reporting
            </span>

            <span className="rounded-full border border-[#D2E5ED] bg-[#F5FAFC] px-3 py-1.5 text-[10px] font-medium text-[#397A9B]">
              Secure workspace
            </span>

            <span className="rounded-full border border-[#D2E5ED] bg-[#F5FAFC] px-3 py-1.5 text-[10px] font-medium text-[#397A9B]">
              Organization management
            </span>

          </div>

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

        <div className="mb-10 overflow-hidden rounded-2xl border border-[#C9DDE7] bg-white shadow-[0_12px_35px_rgba(6,28,43,0.07)]">

          {/* Create header */}

          <div className="border-b border-[#DCE8EE] bg-[#EDF7FA] px-7 py-6">

            <div className="flex items-start gap-4">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#C5E2EC] bg-white text-[#319BCB] shadow-sm">

                <span className="text-2xl font-light">
                  +
                </span>

              </div>

              <div>

                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#319BCB]">
                  Start Here
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#061C2B]">
                  Create a new organization
                </h2>

                <p className="mt-1 text-sm text-[#647D8C]">
                  Create an organization and
                  assign its initial App Admin.
                </p>

              </div>

            </div>

          </div>

          {/* Create form */}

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
                  className="mt-2 w-full rounded-xl border border-[#C9DDE7] bg-white px-4 py-3 text-sm text-[#183247] outline-none transition focus:border-[#319BCB] focus:ring-2 focus:ring-[#319BCB]/10"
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
                  className="mt-2 w-full rounded-xl border border-[#C9DDE7] bg-white px-4 py-3 text-sm text-[#183247] outline-none transition focus:border-[#319BCB] focus:ring-2 focus:ring-[#319BCB]/10"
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
                  className="mt-2 w-full rounded-xl border border-[#C9DDE7] bg-white px-4 py-3 text-sm text-[#183247] outline-none transition focus:border-[#319BCB] focus:ring-2 focus:ring-[#319BCB]/10"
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
                  className="mt-2 w-full rounded-xl border border-[#C9DDE7] bg-white px-4 py-3 text-sm text-[#183247] outline-none transition focus:border-[#319BCB] focus:ring-2 focus:ring-[#319BCB]/10"
                />

              </div>

              {/* App Admin Phone */}

<div>
  <label
    htmlFor="app-admin-phone"
    className="block text-sm font-semibold text-[#183247]"
  >
    Initial App Admin Phone Number
  </label>

  <input
  id="app-admin-phone"
  type="tel"
  required
  autoComplete="tel"
  value={appAdminPhone}
  onChange={(event) =>
    setAppAdminPhone(event.target.value)
  }
  placeholder="+91 9876543210"
  className="mt-2 w-full rounded-xl border border-[#C9DDE7] bg-white px-4 py-3 text-sm text-[#183247] outline-none transition focus:border-[#319BCB] focus:ring-2 focus:ring-[#319BCB]/10"
/>
</div>

            </div>

            <button
              type="button"
              onClick={createTenant}
              disabled={creating}
              className="mt-7 rounded-xl bg-[#061C2B] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(6,28,43,0.14)] transition hover:bg-[#0D3048] hover:shadow-[0_10px_22px_rgba(6,28,43,0.18)] disabled:cursor-not-allowed disabled:opacity-50"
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

            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C9E3EC] bg-[#E8F5F9] text-[#319BCB]">

              <span className="text-lg">
                ▦
              </span>

            </div>

            <div>

              <h2 className="text-xl font-bold text-[#061C2B]">
                BRSR Organizations
              </h2>

              <p className="mt-1 text-sm text-[#647D8C]">
                Manage organizations registered
                on the BRSR platform.
              </p>

            </div>

          </div>

          {/* =================================================
              EMPTY STATE
          ================================================= */}

          {tenants.length === 0 ? (

            <div className="rounded-2xl border border-[#C9DDE7] bg-white p-10 text-center shadow-[0_8px_25px_rgba(6,28,43,0.05)]">

              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#C9E3EC] bg-[#E8F5F9] text-[#319BCB]">
                ▦
              </div>

              <h3 className="mt-4 font-semibold text-[#061C2B]">
                No BRSR organizations found
              </h3>

              <p className="mt-2 text-sm text-[#647D8C]">
                Create your first organization
                above.
              </p>

            </div>

          ) : (

            /* =================================================
               ORGANIZATION LIST
            ================================================= */

            <div className="overflow-hidden rounded-2xl border border-[#C9DDE7] bg-white shadow-[0_8px_28px_rgba(6,28,43,0.06)]">

              {/* Table Header */}

              <div className="hidden grid-cols-[1.4fr_1.7fr_1.4fr_1fr_1.1fr_100px] gap-4 border-b border-[#DCE7EE] bg-[#EDF7FA] px-6 py-4 text-xs font-semibold uppercase tracking-wide text-[#587688] lg:grid">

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

              {/* Organization Rows */}

              {tenants.map((tenant) => {

                const tenantId =
                  tenant.tenantId ||
                  tenant.id;

                const isEditing =
                  editingTenantId ===
                  tenantId;

                return (
                  <div
                    key={tenant.id}
                    className="border-b border-[#E1EBEF] last:border-b-0"
                  >

                    {/* Main Row */}

                    <div className="grid gap-4 px-6 py-5 lg:grid-cols-[1.4fr_1.7fr_1.4fr_1fr_1.1fr_100px] lg:items-center">

                      {/* Organization */}

                      <div>

                        <div className="font-semibold text-[#061C2B]">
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

                        {!tenant.applications
                          ?.brsr &&
                          !tenant.applications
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
                            if (isEditing) {
                              closeTenantEdit();
                            } else {
                              openTenantEdit(
                                tenant,
                              );
                            }
                          }}
                          className={
                            isEditing
                              ? "flex h-9 w-9 items-center justify-center rounded-lg border border-[#319BCB] bg-[#EAF6FB] text-[#319BCB] transition"
                              : "flex h-9 w-9 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#64748B] transition hover:border-[#319BCB] hover:bg-[#F4FBFE] hover:text-[#319BCB]"
                          }
                        >
                          {isEditing ? (
                            <X size={17} />
                          ) : (
                            <Pencil size={16} />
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
                          <Trash2 size={16} />
                        </button>

                      </div>

                    </div>

                    {/* =================================================
                        INLINE EDIT SECTION
                    ================================================= */}

                    {isEditing && (

                      <div className="border-t border-[#DCE7EE] bg-[#F3F9FB] px-6 py-6">

                        <div className="mb-5">

                          <h3 className="text-base font-bold text-[#061C2B]">
                            Edit Organization
                          </h3>

                          <p className="mt-1 text-sm text-[#647D8C]">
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
                                  event.target
                                    .value,
                                )
                              }
                              className="mt-2 w-full rounded-xl border border-[#C9DDE7] bg-white px-4 py-3 text-sm text-[#183247] outline-none transition focus:border-[#319BCB] focus:ring-2 focus:ring-[#319BCB]/10"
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
                                  event.target
                                    .value,
                                )
                              }
                              placeholder="https://example.com"
                              className="mt-2 w-full rounded-xl border border-[#C9DDE7] bg-white px-4 py-3 text-sm text-[#183247] outline-none transition focus:border-[#319BCB] focus:ring-2 focus:ring-[#319BCB]/10"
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
                            className="inline-flex items-center gap-2 rounded-lg bg-[#061C2B] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0D3048] disabled:cursor-not-allowed disabled:opacity-50"
                          >

                            <Save size={16} />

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

                            <X size={16} />

                            Cancel

                          </button>

                        </div>

                      </div>

                    )}

                  </div>
                );
              })}

            </div>

          )}

        </div>

      </div>

    </div>
  );
}