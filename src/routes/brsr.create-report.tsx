import {
  createFileRoute,
  Link,
  useNavigate,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FileText,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";

import { useBRSRData } from "@/context/BRSRDataContext";
import { useAuth } from "@/context/AuthContext";

import {
  deleteReport,
  getReports,
  type BRSRReport,
} from "@/lib/brsrReports";

export const Route = createFileRoute("/brsr/create-report")({
  component: CreateReportPage,
});

function CreateReportPage() {
  const navigate = useNavigate();

  const {
    createNewReport,
    tenantId: contextTenantId,
  } = useBRSRData();

  const {
    tenantId: authTenantId,
  } = useAuth();

  const activeTenantId =
    authTenantId ||
    contextTenantId ||
    sessionStorage.getItem("activeTenantLoginId");

  const [reports, setReports] = useState<BRSRReport[]>([]);
  const [loadingReports, setLoadingReports] = useState(true);
  const [creating, setCreating] = useState(false);
  const [reportingPeriod, setReportingPeriod] =
    useState("FY 2025-26");

  useEffect(() => {
    if (!activeTenantId) {
      setLoadingReports(false);
      return;
    }

    const loadReports = async () => {
      try {
        setLoadingReports(true);

        const result = await getReports(activeTenantId);

        const sortedReports = [...result].sort((a, b) => {
          const aTime =
            a.updatedAt &&
            typeof a.updatedAt === "object" &&
            "seconds" in a.updatedAt
              ? Number(
                  (
                    a.updatedAt as {
                      seconds: number;
                    }
                  ).seconds,
                )
              : 0;

          const bTime =
            b.updatedAt &&
            typeof b.updatedAt === "object" &&
            "seconds" in b.updatedAt
              ? Number(
                  (
                    b.updatedAt as {
                      seconds: number;
                    }
                  ).seconds,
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
    <div className="min-h-screen bg-[#F8FAFC] text-[#0B1F2A]">

      {/* Top accent */}
      <div className="h-1 bg-[#5BA9D6]" />

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-6 lg:px-8 lg:py-12">

        {/* =====================================================
            PAGE HEADER
        ===================================================== */}
        <section className="text-center">

          <div className="inline-flex items-center gap-2 rounded-full border border-[#D5E3EB] bg-white px-4 py-2 shadow-sm">
            <span className="size-2 rounded-full bg-[#5BA9D6]" />

            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#35779D]">
              BRSR PLATFORM
            </span>
          </div>

          <h1 className="mx-auto mt-5 max-w-2xl text-4xl font-extrabold tracking-tight text-[#0B1F2A] sm:text-5xl">
            Manage your{" "}
            <span className="text-[#4B9BC5]">
              BRSR reports.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-[#718593] sm:text-base">
            Create a new reporting period or continue
            working on an existing report for your
            organization.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF6FA] px-3 py-1.5 text-[11px] font-medium text-[#397A9D]">
              <FileText className="size-3.5" />
              Structured reporting
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF6FA] px-3 py-1.5 text-[11px] font-medium text-[#397A9D]">
              <ShieldCheck className="size-3.5" />
              Secure workspace
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF6FA] px-3 py-1.5 text-[11px] font-medium text-[#397A9D]">
              <CheckCircle2 className="size-3.5" />
              Evidence ready
            </span>

          </div>

        </section>


        {/* =====================================================
            CREATE NEW REPORT — PRIMARY SECTION
        ===================================================== */}
        <section className="mt-9">

          <div className="overflow-hidden rounded-2xl border border-[#C9DDE8] bg-white shadow-[0_12px_35px_rgba(11,31,42,0.06)]">

            {/* Section header */}
            <div className="border-b border-[#E4EDF2] bg-[#F4F9FB] px-6 py-6 sm:px-8">

              <div className="flex items-start gap-4">

                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#E4F2F7]">
                  <Plus className="size-5 text-[#438BAF]" />
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#438BAF]">
                    START HERE
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-[#0B1F2A]">
                    Create a new BRSR report
                  </h2>

                  <p className="mt-1.5 max-w-xl text-sm leading-6 text-[#718593]">
                    Start a fresh reporting period and begin
                    entering your organization's BRSR information.
                  </p>
                </div>

              </div>

            </div>


            {/* Form */}
<div className="px-6 py-7 sm:px-8">
  <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">

    <div className="min-w-0">
      <label
        htmlFor="reporting-period"
        className="flex items-center gap-2 text-sm font-semibold text-[#304755]"
      >
        <CalendarDays className="size-4 text-[#4B9BC5]" />
        Reporting Period
      </label>

      <select
        id="reporting-period"
        value={reportingPeriod}
        onChange={(event) =>
          setReportingPeriod(event.target.value)
        }
        className="mt-2.5 h-14 w-full rounded-lg border border-[#C9DAE3] bg-white px-4 text-sm text-[#0B1F2A] outline-none transition focus:border-[#5BA9D6] focus:ring-2 focus:ring-[#5BA9D6]/15"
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

      <p className="mt-2 text-xs text-[#8495A0]">
        Select the financial year for the report you want to create.
      </p>
    </div>

    <button
      type="button"
      onClick={handleCreateReport}
      disabled={creating}
      className="mt-[29px] inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0B2537] px-8 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#12364D] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
    >
      {creating ? (
        "Creating Report..."
      ) : (
        <>
          Create BRSR Report
          <ArrowRight className="size-4" />
        </>
      )}
    </button>

  </div>
</div>

          </div>

        </section>


        {/* =====================================================
            PREVIOUS REPORTS — SECONDARY SECTION
        ===================================================== */}
        <section className="mt-8">

          <div className="mb-4 flex items-end justify-between">

            <div>

              <div className="flex items-center gap-2.5">

                <div className="flex size-9 items-center justify-center rounded-lg bg-[#EAF4F8]">
                  <ClipboardList className="size-4 text-[#438BAF]" />
                </div>

                <h2 className="text-lg font-bold text-[#0B1F2A]">
                  Previous reports
                </h2>

              </div>

              <p className="mt-1.5 text-sm text-[#7A8C98]">
                Continue working on a report you already created.
              </p>

            </div>

            {!loadingReports && reports.length > 0 && (
              <span className="text-xs font-medium text-[#82939E]">
                {reports.length}{" "}
                {reports.length === 1
                  ? "report"
                  : "reports"}
              </span>
            )}

          </div>


          <div className="overflow-hidden rounded-2xl border border-[#D8E4EA] bg-white shadow-[0_8px_30px_rgba(11,31,42,0.04)]">

            {loadingReports ? (

              <div className="flex min-h-32 items-center justify-center">

                <div className="flex items-center gap-3 text-sm text-[#718593]">

                  <div className="flex size-8 items-center justify-center rounded-lg bg-[#EDF6FA]">
                    <FileText className="size-4 animate-pulse text-[#4B9BC5]" />
                  </div>

                  Loading reports...

                </div>

              </div>

            ) : reports.length === 0 ? (

              <div className="px-6 py-10 text-center">

                <div className="mx-auto flex size-11 items-center justify-center rounded-xl bg-[#EDF6FA]">
                  <FileText className="size-5 text-[#4B9BC5]" />
                </div>

                <h3 className="mt-3 text-sm font-semibold text-[#0B1F2A]">
                  No previous reports
                </h3>

                <p className="mx-auto mt-1.5 max-w-sm text-xs leading-5 text-[#7A8C98]">
                  Once you create a BRSR report, it will
                  appear here for continued editing.
                </p>

              </div>

            ) : (

              <div className="divide-y divide-[#E7EEF2]">

                {reports.map((report) => (

                  <div
                    key={report.id}
                    className="flex flex-col gap-4 px-5 py-5 transition-colors hover:bg-[#FAFCFD] sm:flex-row sm:items-center sm:justify-between sm:px-6"
                  >

                    <div className="flex min-w-0 items-center gap-3.5">

                      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-[#D4E5ED] bg-[#EFF7FA]">
                        <FileText className="size-4 text-[#438BAF]" />
                      </div>

                      <div className="min-w-0">

                        <h3 className="truncate text-sm font-bold text-[#0B1F2A]">
                          BRSR Report
                        </h3>

                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#7A8C98]">

                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="size-3.5" />
                            {report.reportingPeriod}
                          </span>

                          <span className="size-1 rounded-full bg-[#B5C4CC]" />

                          <span className="capitalize">
                            {report.status}
                          </span>

                        </div>

                      </div>

                    </div>


                    <div className="flex shrink-0 items-center gap-2">

                      <Link
                        to="/brsr"
                        search={{
                          reportId: report.id,
                        }}
                        className="group inline-flex items-center gap-2 rounded-lg bg-[#5BA9D6] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#438FB9] hover:shadow-md"
                      >
                        Open Report

                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>

                      <button
                        type="button"
                        onClick={() =>
                          handleDeleteReport(
                            report.id,
                          )
                        }
                        className="inline-flex items-center justify-center rounded-lg border border-[#E5CACA] px-3.5 py-2.5 text-xs font-semibold text-[#B05252] transition-colors hover:bg-[#FFF7F7]"
                      >
                        <Trash2 className="size-3.5 sm:mr-1.5" />

                        <span className="hidden sm:inline">
                          Delete
                        </span>
                      </button>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </div>

        </section>


        {/* =====================================================
            WORKSPACE INFORMATION
        ===================================================== */}
        <section className="mt-6">

          <div className="flex flex-col gap-3 rounded-xl border border-[#D8E5EB] bg-[#F0F7FA] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-center gap-2.5">

              <ShieldCheck className="size-4 shrink-0 text-[#438BAF]" />

              <p className="text-xs text-[#617986]">
                Your reports remain securely associated with
                your organization workspace.
              </p>

            </div>

            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#438BAF]">
              Organization workspace
            </span>

          </div>

        </section>

      </main>
    </div>
  );
}