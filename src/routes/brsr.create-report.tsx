import {
  createFileRoute,
  Link,
  useNavigate,
} from "@tanstack/react-router";

import { useEffect, useState } from "react";

import {
  ArrowRight,
  Plus,
} from "lucide-react";

import { useBRSRData } from "@/context/BRSRDataContext";

import { MoreVertical, Users } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

import {
  deleteReport,
  getReports,
  type BRSRReport,
} from "@/lib/brsrReports";

export const Route = createFileRoute(
  "/brsr/create-report",
)({
  component: CreateReportPage,
});

function CreateReportPage() {
  const navigate = useNavigate();

  const {
    createNewReport,
    tenantId: contextTenantId,
  } = useBRSRData();

  const {
    isAppAdmin,
    tenantId: authTenantId,
  } = useAuth();

  const activeTenantId =
    authTenantId ||
    contextTenantId ||
    sessionStorage.getItem("activeTenantLoginId");

  const [reports, setReports] =
    useState<BRSRReport[]>([]);

  const [loadingReports, setLoadingReports] =
    useState(true);

  const [creating, setCreating] =
    useState(false);

  const [reportingPeriod, setReportingPeriod] =
    useState("FY 2025-26");

  /*
   * Load previously created reports
   * for the current tenant.
   */
  useEffect(() => {
    if (!activeTenantId) {
      setLoadingReports(false);
      return;
    }

    const loadReports = async () => {
      try {
        setLoadingReports(true);

        const result =
          await getReports(activeTenantId);

        /*
         * Show newest reports first.
         */
        const sortedReports =
          [...result].sort((a, b) => {
            const aTime =
              a.updatedAt &&
                typeof a.updatedAt === "object" &&
                "seconds" in a.updatedAt
                ? Number(
                  (a.updatedAt as {
                    seconds: number;
                  }).seconds,
                )
                : 0;

            const bTime =
              b.updatedAt &&
                typeof b.updatedAt === "object" &&
                "seconds" in b.updatedAt
                ? Number(
                  (b.updatedAt as {
                    seconds: number;
                  }).seconds,
                )
                : 0;

            return bTime - aTime;
          });

        setReports(sortedReports);
      } catch (error) {
        console.error(
          "Failed to load BRSR reports:",
          error,
        );
      } finally {
        setLoadingReports(false);
      }
    };

    void loadReports();
  }, [activeTenantId]);

  /*
   * Create a new report.
   */
  const handleCreateReport = async () => {
    try {
      if (!activeTenantId) {
        alert(
          "No active tenant is selected. Please select a tenant first.",
        );
        return;
      }

      setCreating(true);

      const reportId =
        await createNewReport(reportingPeriod);

      navigate({
        to: "/brsr",
        search: {
          reportId,
        },
      });
    } catch (error) {
      console.error(
        "Failed to create BRSR report:",
        error,
      );

      alert(
        "Failed to create the report. Please try again.",
      );
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteReport = async (
    reportId: string,
  ) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this report? This action cannot be undone.",
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteReport(
        activeTenantId!,
        reportId,
      );

      setReports((current) =>
        current.filter(
          (report) => report.id !== reportId,
        ),
      );

      if (
        localStorage.getItem("brsr-report-id") ===
        reportId
      ) {
        localStorage.removeItem(
          "brsr-report-id",
        );
      }

      alert("Report deleted successfully.");
    } catch (error) {
      console.error(
        "Failed to delete BRSR report:",
        error,
      );

      alert(
        "Failed to delete the report. Please try again.",
      );
    }
  };

  return (
    <div className="min-h-screen bg-white px-4 py-16">
      <div className="mx-auto max-w-4xl">

        {/* Header */}
        <div className="relative text-center">
          {isAppAdmin && (
            <div className="absolute right-0 top-0">
              <details className="relative">
                <summary className="flex cursor-pointer list-none items-center justify-center rounded-lg border border-[#ECE9F4] bg-white p-2.5 text-[#6B6480] shadow-sm hover:bg-[#FAF9FE]">
                  <MoreVertical className="h-5 w-5" />
                </summary>

                <div className="absolute right-0 z-50 mt-2 w-52 rounded-xl border border-[#ECE9F4] bg-white p-2 shadow-lg">
                  <Link
                    to="/brsr/administration"
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#1A0F2E] hover:bg-[#FAF9FE]"
                  >
                    <Users className="h-4 w-4 text-[#7C3AED]" />
                    User Management
                  </Link>
                </div>
              </details>
            </div>
          )}

          <div
            className="mx-auto inline-flex items-center gap-2 rounded-full px-4 py-2"
            style={{
              backgroundColor: "#F3EFFC",
            }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: "#7C3AED",
              }}
            />

            <span
              className="text-xs font-bold tracking-[0.12em]"
              style={{
                color: "#6D28D9",
              }}
            >
              BRSR PLATFORM
            </span>
          </div>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[#1A0F2E]">
            BRSR Reports
          </h1>

          <p className="mt-3 text-[#6B6480]">
            Open an existing report or create a new
            reporting period.
          </p>

        </div>

        {/* Existing Reports */}
        <div className="mt-10">

          <div className="mb-4">
            <h2 className="text-xl font-bold text-[#1A0F2E]">
              Previously Created Reports
            </h2>

            <p className="mt-1 text-sm text-[#6B6480]">
              Continue working on a report that was
              previously created for this organization.
            </p>
          </div>

          <div
            className="overflow-hidden rounded-3xl bg-white"
            style={{
              border: "1px solid #ECE9F4",
              boxShadow:
                "0 12px 40px rgba(124,58,237,0.06)",
            }}
          >

            {loadingReports ? (
              <div className="p-8 text-center text-sm text-[#6B6480]">
                Loading previous reports...
              </div>
            ) : reports.length === 0 ? (
              <div className="p-8 text-center">

                <div
                  className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: "#F3EFFC",
                  }}
                >
                  <Plus
                    className="size-5"
                    style={{
                      color: "#7C3AED",
                    }}
                  />
                </div>

                <h3 className="mt-4 font-semibold text-[#1A0F2E]">
                  No reports created yet
                </h3>

                <p className="mt-2 text-sm text-[#6B6480]">
                  Create your first BRSR report below.
                </p>

              </div>
            ) : (
              <div className="divide-y divide-[#ECE9F4]">

                {reports.map((report) => (
                  <div
                    key={report.id}
                    className="flex flex-col gap-5 p-6 transition-colors hover:bg-[#FAF9FE] sm:flex-row sm:items-center sm:justify-between"
                  >

                    <div className="flex items-start gap-4">

                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor:
                            "#F3EFFC",
                        }}
                      >
                        <span
                          className="font-bold"
                          style={{
                            color: "#7C3AED",
                          }}
                        >
                          B
                        </span>
                      </div>

                      <div>

                        <h3 className="font-semibold text-[#1A0F2E]">
                          BRSR Report
                        </h3>

                        <p className="mt-1 text-sm text-[#6B6480]">
                          {report.reportingPeriod}
                        </p>

                        <p className="mt-1 text-xs capitalize text-[#8A8399]">
                          Status: {report.status}
                        </p>

                      </div>

                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <Link
                        to="/brsr"
                        search={{
                          reportId: report.id,
                        }}
                        className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 font-semibold text-white transition-all hover:-translate-y-0.5"
                        style={{
                          background:
                            "linear-gradient(135deg, #A78BFA 0%, #7C3AED 100%)",
                          boxShadow:
                            "0 6px 16px rgba(124,58,237,0.20)",
                        }}
                      >
                        Open Report

                        <ArrowRight
                          aria-hidden="true"
                          className="size-4"
                        />
                      </Link>

                      <button
                        type="button"
                        onClick={() =>
                          handleDeleteReport(report.id)
                        }
                        className="inline-flex items-center justify-center rounded-full border border-red-200 px-5 py-2.5 font-semibold text-red-600 transition-colors hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>

                  </div>
                ))}

              </div>
            )}

          </div>
        </div>

        {/* Create New Report */}
        <div
          className="mt-10 rounded-3xl bg-white p-8"
          style={{
            border: "1px solid #ECE9F4",
            boxShadow:
              "0 20px 60px rgba(124,58,237,0.10)",
          }}
        >

          <div>
            <h2 className="text-xl font-bold text-[#1A0F2E]">
              Create New Report
            </h2>

            <p className="mt-1 text-sm text-[#6B6480]">
              Start a new BRSR reporting period.
            </p>
          </div>

          <label
            htmlFor="reporting-period"
            className="mt-6 block text-sm font-semibold text-[#1A0F2E]"
          >
            Reporting Period
          </label>

          <select
            id="reporting-period"
            value={reportingPeriod}
            onChange={(event) =>
              setReportingPeriod(
                event.target.value,
              )
            }
            className="mt-3 w-full rounded-xl border px-4 py-3 outline-none"
            style={{
              borderColor: "#ECE9F4",
              color: "#1A0F2E",
            }}
          >
            <option value="FY 2025-26">
              FY 2025-26
            </option>

            <option value="FY 2024-25">
              FY 2024-25
            </option>

            <option value="FY 2023-24">
              FY 2023-24
            </option>
          </select>

          <button
            type="button"
            onClick={handleCreateReport}
            disabled={creating}
            className="mt-8 w-full rounded-xl px-5 py-3.5 font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-50"
            style={{
              background:
                "linear-gradient(135deg, #A78BFA 0%, #7C3AED 100%)",
              boxShadow:
                "0 8px 20px rgba(124,58,237,0.20)",
            }}
          >
            {creating
              ? "Creating Report..."
              : "Create BRSR Report"}
          </button>

        </div>

      </div>
    </div>
  );
}