import { createFileRoute } from "@tanstack/react-router";

import { useEffect, useState } from "react";

import { useAuth } from "@/context/AuthContext";

import {
  collection,
  doc,
  getDocs,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import { firestore } from "@/lib/firebase.config";

import { permanentlyDeleteTenant } from "@/lib/brsrFirestore";

import {
  RotateCcw,
  Trash2,
  AlertTriangle,
} from "lucide-react";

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

export const Route = createFileRoute(
  "/brsr/tenant-purge",
)({
  component: RouteComponent,

  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const {
            deleteDynamicFolderTree,
          } = await import(
            "@/lib/cloudinary.server"
          );

          const body =
            await request.json();

          const tenantId =
            body?.tenantId;

          if (
            typeof tenantId !== "string"
          ) {
            return Response.json(
              {
                error:
                  "Missing tenantId.",
              },
              {
                status: 400,
              },
            );
          }

          const tenantFolder =
            `OmneVu-BRSR/v1/${tenantId}`;

          console.log(
            "Deleting Cloudinary tenant folder:",
            tenantFolder,
          );

          await deleteDynamicFolderTree(
            tenantFolder,
          );

          return Response.json({
            success: true,
          });
        } catch (error) {
          console.error(
            "Cloudinary tenant deletion failed:",
            JSON.stringify(
              error,
              Object.getOwnPropertyNames(error),
              2,
            ),
          );

          const message =
            error instanceof Error
              ? error.message
              : JSON.stringify(error);

          return Response.json(
            {
              error:
                `Failed to delete Cloudinary tenant files: ${message}`,
            },
            {
              status: 500,
            },
          );
        }
      },
    },
  },
});

function RouteComponent() {
  const {
    isSuperAdmin,
    loading: authLoading,
  } = useAuth();

  const [tenants, setTenants] =
    useState<Tenant[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [actionTenantId, setActionTenantId] =
    useState<string | null>(null);

  // =========================================================
  // LOAD TENANTS MARKED FOR DELETION
  // =========================================================

  const loadMarkedTenants = async () => {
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

      const markedTenants =
        snapshot.docs
          .map((tenantDoc) => ({
            id: tenantDoc.id,
            ...(tenantDoc.data() as Omit<
              Tenant,
              "id"
            >),
          }))
          .filter(
            (tenant) =>
              tenant.status ===
              "marked_for_deletion",
          );

      setTenants(markedTenants);
    } catch (err) {
      console.error(
        "Failed to load tenants marked for deletion:",
        err,
      );

      setError(
        "Failed to load tenants marked for deletion.",
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // RESTORE TENANT
  // =========================================================

  const restoreTenant = async (
    tenant: Tenant,
  ) => {
    const tenantId =
      tenant.tenantId ||
      tenant.id;

    try {
      setActionTenantId(tenantId);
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
          status: "active",
          updatedAt:
            serverTimestamp(),
        },
      );

      await loadMarkedTenants();
    } catch (err) {
      console.error(
        "Failed to restore tenant:",
        err,
      );

      setError(
        "Failed to restore tenant. Please try again.",
      );
    } finally {
      setActionTenantId(null);
    }
  };

  // =========================================================
  // PERMANENT DELETE
  // =========================================================

  const handlePermanentDelete =
    async (tenant: Tenant) => {
      const tenantId =
        tenant.tenantId ||
        tenant.id;

      const confirmed =
        window.confirm(
          `Are you sure you want to permanently delete "${tenant.tenantName || "this tenant"}"? This action cannot be undone.`,
        );

      if (!confirmed) {
        return;
      }

      try {
        setActionTenantId(
          tenantId,
        );

        setError(null);

        await permanentlyDeleteTenant(
          tenantId,
        );

        await loadMarkedTenants();
      } catch (err) {
        console.error(
          "Failed to permanently delete tenant:",
          err,
        );

        setError(
          "Failed to permanently delete tenant. Please try again.",
        );
      } finally {
        setActionTenantId(null);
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
      void loadMarkedTenants();
    }
  }, [
    authLoading,
    isSuperAdmin,
  ]);

  // =========================================================
  // LOADING
  // =========================================================

  if (
    authLoading ||
    loading
  ) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F4F3EF]">

        {/* Background grid */}

        <div
          className="pointer-events-none absolute inset-0 opacity-[0.48]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(6,28,43,0.065) 1px, transparent 1px), linear-gradient(90deg, rgba(6,28,43,0.065) 1px, transparent 1px)",
            backgroundSize:
              "56px 56px",
          }}
        />

        {/* Background rings */}

        <div className="pointer-events-none absolute -right-[210px] -top-[210px] h-[570px] w-[570px] rounded-full border border-[#C5E3EE]/70" />

        <div className="pointer-events-none absolute -right-[145px] -top-[145px] h-[440px] w-[440px] rounded-full border-[24px] border-[#E1F0F5]/80" />

        <div className="pointer-events-none absolute -bottom-[260px] -left-[240px] h-[560px] w-[560px] rounded-full border border-[#C5E3EE]/60" />

        <div className="pointer-events-none absolute -bottom-[205px] -left-[185px] h-[430px] w-[430px] rounded-full border-[22px] border-[#E1F0F5]/80" />

        <div className="relative z-10 text-sm text-[#64748B]">
          Loading tenants marked for
          deletion...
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

        {/* Grid */}

        <div
          className="pointer-events-none absolute inset-0 opacity-[0.48]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(6,28,43,0.065) 1px, transparent 1px), linear-gradient(90deg, rgba(6,28,43,0.065) 1px, transparent 1px)",
            backgroundSize:
              "56px 56px",
          }}
        />

        {/* Rings */}

        <div className="pointer-events-none absolute -right-[210px] -top-[210px] h-[570px] w-[570px] rounded-full border border-[#C5E3EE]/70" />

        <div className="pointer-events-none absolute -right-[145px] -top-[145px] h-[440px] w-[440px] rounded-full border-[24px] border-[#E1F0F5]/80" />

        <div className="relative z-10 mx-auto max-w-2xl">

          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
            You do not have permission
            to access tenant purge
            management.
          </div>

        </div>
      </div>
    );
  }

  // =========================================================
  // PAGE UI
  // =========================================================

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F3EF] px-5 py-10 sm:px-6 lg:px-8">

      {/* =====================================================
          BACKGROUND DECORATION
      ===================================================== */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">

        {/* Main technical grid */}

        <div
          className="absolute inset-0 opacity-[0.48]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(6,28,43,0.065) 1px, transparent 1px), linear-gradient(90deg, rgba(6,28,43,0.065) 1px, transparent 1px)",
            backgroundSize:
              "56px 56px",
          }}
        />

        {/* Secondary subtle grid */}

        <div
          className="absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(53,166,216,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(53,166,216,0.10) 1px, transparent 1px)",
            backgroundSize:
              "112px 112px",
          }}
        />

        {/* =================================================
            TOP RIGHT RINGS
        ================================================= */}

        <div className="absolute -right-[215px] -top-[215px] h-[580px] w-[580px] rounded-full border border-[#C1DFEA]/70" />

        <div className="absolute -right-[155px] -top-[155px] h-[460px] w-[460px] rounded-full border-[24px] border-[#E0EFF4]/85" />

        <div className="absolute -right-[100px] -top-[100px] h-[350px] w-[350px] rounded-full border border-[#C9E4ED]/80" />

        {/* =================================================
            BOTTOM LEFT RINGS
        ================================================= */}

        <div className="absolute -bottom-[290px] -left-[260px] h-[620px] w-[620px] rounded-full border border-[#C5E2EC]/65" />

        <div className="absolute -bottom-[230px] -left-[200px] h-[480px] w-[480px] rounded-full border-[22px] border-[#E2F0F5]/85" />

      </div>

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <div className="relative z-10 mx-auto max-w-7xl">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="mb-10 text-center">

          <div className="inline-flex items-center gap-2 rounded-full border border-[#C9DDE7] bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#319BCB] shadow-[0_3px_12px_rgba(6,28,43,0.06)]">

            <span className="h-1.5 w-1.5 rounded-full bg-[#35A6D8]" />

            BRSR Platform

          </div>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[#061C2B]">

            Tenant{" "}

            <span className="text-[#319BCB]">
              Purge.
            </span>

          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[#647D8C]">

            Manage organizations that
            have been marked for deletion.

          </p>

          {/* Feature pills */}

          <div className="mt-5 flex flex-wrap justify-center gap-2">

            <span className="rounded-full border border-[#D2E5ED] bg-[#F5FAFC] px-3 py-1.5 text-[10px] font-medium text-[#397A9B]">
              Deletion management
            </span>

            <span className="rounded-full border border-[#D2E5ED] bg-[#F5FAFC] px-3 py-1.5 text-[10px] font-medium text-[#397A9B]">
              Organization recovery
            </span>

            <span className="rounded-full border border-[#D2E5ED] bg-[#F5FAFC] px-3 py-1.5 text-[10px] font-medium text-[#397A9B]">
              Secure deletion
            </span>

          </div>

        </div>

        {/* =================================================
            WARNING INFORMATION
        ================================================= */}

        <div className="mb-6 flex items-start gap-4 rounded-2xl border border-[#F3D6A4] bg-[#FFFBF3] px-5 py-4 shadow-[0_5px_18px_rgba(146,92,15,0.04)]">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0D5] text-[#D97706]">

            <AlertTriangle
              size={19}
            />

          </div>

          <div>

            <h3 className="text-sm font-bold text-[#92400E]">
              Deletion Management
            </h3>

            <p className="mt-1 text-sm leading-5 text-[#A16207]">

              Organizations shown here
              have been marked for
              deletion. You can restore
              an organization or
              permanently delete it.

            </p>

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
            EMPTY STATE / TENANT LIST
        ================================================= */}

        {tenants.length === 0 ? (

          <div className="rounded-2xl border border-[#C9DDE7] bg-white p-12 text-center shadow-[0_10px_30px_rgba(6,28,43,0.06)]">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C9E3EC] bg-[#E8F5F9] text-[#319BCB]">

              <Trash2 size={22} />

            </div>

            <h2 className="mt-5 text-lg font-bold text-[#061C2B]">

              No tenants marked for
              deletion

            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#647D8C]">

              Organizations marked for
              deletion will appear
              here.

            </p>

          </div>

        ) : (

          <div className="overflow-hidden rounded-2xl border border-[#C9DDE7] bg-white shadow-[0_10px_30px_rgba(6,28,43,0.06)]">

            {/* =================================================
                TABLE HEADER
            ================================================= */}

            <div className="hidden grid-cols-[1.4fr_1.7fr_1.5fr_1fr_1.4fr] gap-4 border-b border-[#DCE7EE] bg-[#EDF7FA] px-6 py-4 text-xs font-semibold uppercase tracking-wide text-[#587688] lg:grid">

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
                Status
              </div>

              <div className="text-right">
                Manage
              </div>

            </div>

            {/* =================================================
                TENANT ROWS
            ================================================= */}

            {tenants.map(
              (tenant) => {

                const tenantId =
                  tenant.tenantId ||
                  tenant.id;

                const isProcessing =
                  actionTenantId ===
                  tenantId;

                return (
                  <div
                    key={tenant.id}
                    className="border-b border-[#E1EBEF] last:border-b-0"
                  >

                    {/* MAIN ROW */}

                    <div className="grid gap-5 px-6 py-5 lg:grid-cols-[1.4fr_1.7fr_1.5fr_1fr_1.4fr] lg:items-center">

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

                      {/* Status */}

                      <div>

                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F6C28B] bg-[#FFF8EF] px-3 py-1 text-xs font-semibold text-[#D97706]">

                          <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />

                          Marked for
                          Deletion

                        </span>

                      </div>

                      {/* Actions */}

                      <div className="flex items-center justify-start gap-3 lg:justify-end">

                        {/* RESTORE */}

                        <button
                          type="button"
                          onClick={() =>
                            restoreTenant(
                              tenant,
                            )
                          }
                          disabled={
                            isProcessing
                          }
                          title="Restore organization"
                          className="inline-flex items-center gap-2 rounded-lg border border-[#C9DDE7] bg-white px-4 py-2.5 text-sm font-semibold text-[#39708D] transition hover:border-[#319BCB] hover:bg-[#F4FBFE] hover:text-[#319BCB] disabled:cursor-not-allowed disabled:opacity-50"
                        >

                          <RotateCcw
                            size={16}
                          />

                          {isProcessing
                            ? "Processing..."
                            : "Restore"}

                        </button>

                        {/* PERMANENT DELETE */}

                        <button
                          type="button"
                          onClick={() =>
                            handlePermanentDelete(
                              tenant,
                            )
                          }
                          disabled={
                            isProcessing
                          }
                          title="Permanently delete organization"
                          className="inline-flex items-center gap-2 rounded-lg border border-[#F1B8B8] bg-white px-4 py-2.5 text-sm font-semibold text-[#D33A3A] transition hover:bg-[#FFF5F5] hover:text-[#B91C1C] disabled:cursor-not-allowed disabled:opacity-50"
                        >

                          <Trash2
                            size={16}
                          />

                          Delete
                          Permanently

                        </button>

                      </div>

                    </div>

                  </div>
                );
              },
            )}

          </div>

        )}

      </div>

    </div>
  );
}