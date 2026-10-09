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

  /* ==========================================================
     LOAD REPORTS
  ========================================================== */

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

  /* ==========================================================
     CREATE REPORT
  ========================================================== */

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

  /* ==========================================================
     DELETE REPORT
  ========================================================== */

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
    <div className="relative min-h-screen overflow-hidden bg-[#F8FAFB] text-[#061C2B]">

      {/* =====================================================
          BACKGROUND
      ===================================================== */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">

        {/* Clean neutral background */}

        <div className="absolute inset-0 bg-[#F8FAFB]" />


        {/* =================================================
            TECHNICAL GRID
        ================================================= */}

        <div
          className="
    absolute
    inset-0
    bg-[linear-gradient(rgba(7,34,52,0.13)_1px,transparent_1px),linear-gradient(90deg,rgba(7,34,52,0.13)_1px,transparent_1px)]
    bg-[size:56px_56px]
    opacity-[0.7]
  "
        />


        {/* =================================================
            SOFT WHITE CENTER
        ================================================= */}

        <div
          className="
            absolute
            inset-0
            bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.35)_55%,transparent_85%)]
          "
        />


        {/* =================================================
            TOP RIGHT DECORATIVE RINGS
        ================================================= */}

        <div
          className="
            absolute
            -right-[230px]
            -top-[210px]
            h-[620px]
            w-[620px]
            rounded-full
            border-[85px]
            border-[#DCEBF1]
            opacity-45
          "
        />

        <div
          className="
            absolute
            -right-[145px]
            -top-[125px]
            h-[450px]
            w-[450px]
            rounded-full
            border-[45px]
            border-[#E5F0F4]
            opacity-50
          "
        />

        <div
          className="
            absolute
            -right-[85px]
            -top-[65px]
            h-[325px]
            w-[325px]
            rounded-full
            border-[24px]
            border-[#EDF5F7]
            opacity-60
          "
        />


        {/* =================================================
            BOTTOM LEFT DECORATIVE RINGS
        ================================================= */}

        <div
          className="
            absolute
            -bottom-[300px]
            -left-[230px]
            h-[650px]
            w-[650px]
            rounded-full
            border-[85px]
            border-[#E1EEF2]
            opacity-50
          "
        />

        <div
          className="
            absolute
            -bottom-[215px]
            -left-[145px]
            h-[480px]
            w-[480px]
            rounded-full
            border-[45px]
            border-[#ECF4F6]
            opacity-60
          "
        />

      </div>


      {/* =====================================================
          TOP ACCENT
      ===================================================== */}

      <div className="relative z-10 h-1 bg-[#35A6D8]" />


      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main className="relative z-10 mx-auto max-w-6xl px-5 py-12 sm:px-6 lg:px-8 lg:py-14">


        {/* ===================================================
            PAGE HEADER
        =================================================== */}

        <section className="text-center">

          <div className="inline-flex items-center gap-2 rounded-full border border-[#C8DDE7] bg-white px-4 py-2 shadow-sm">

            <span className="size-2 rounded-full bg-[#35A6D8]" />

            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#35799B]">
              BRSR PLATFORM
            </span>

          </div>


          <h1 className="mx-auto mt-5 max-w-2xl text-4xl font-extrabold tracking-tight text-[#061C2B] sm:text-5xl">

            Manage your{" "}

            <span className="text-[#319BCB]">
              BRSR reports.
            </span>

          </h1>


          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-[#718692] sm:text-base">

            Create a new reporting period or continue
            working on an existing report for your
            organization.

          </p>


          {/* Feature pills */}

          <div className="mt-6 flex flex-wrap justify-center gap-3">

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4E7EF] bg-[#EDF7FA] px-3 py-1.5 text-[11px] font-medium text-[#397A9D]">

              <FileText className="size-3.5" />

              Structured reporting

            </span>


            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4E7EF] bg-[#EDF7FA] px-3 py-1.5 text-[11px] font-medium text-[#397A9D]">

              <ShieldCheck className="size-3.5" />

              Secure workspace

            </span>


            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4E7EF] bg-[#EDF7FA] px-3 py-1.5 text-[11px] font-medium text-[#397A9D]">

              <CheckCircle2 className="size-3.5" />

              Evidence ready

            </span>

          </div>

        </section>


        {/* ===================================================
            CREATE NEW REPORT
        =================================================== */}

        <section className="mt-9">

          <div className="overflow-hidden rounded-2xl border border-[#C7DDE7] bg-white shadow-[0_18px_50px_rgba(6,28,43,0.08)]">

            {/* Header */}

            <div className="border-b border-[#DCEAF0] bg-[#EDF6FA] px-6 py-6 sm:px-8">

              <div className="flex items-start gap-4">

                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-[#C6E0EA] bg-white shadow-sm">

                  <Plus className="size-5 text-[#319BCB]" />

                </div>


                <div>

                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3983A5]">
                    START HERE
                  </p>


                  <h2 className="mt-1 text-xl font-bold text-[#061C2B]">
                    Create a new BRSR report
                  </h2>


                  <p className="mt-1.5 max-w-xl text-sm leading-6 text-[#718692]">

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

                    <CalendarDays className="size-4 text-[#319BCB]" />

                    Reporting Period

                  </label>


                  <select
                    id="reporting-period"
                    value={reportingPeriod}
                    onChange={(event) =>
                      setReportingPeriod(event.target.value)
                    }
                    className="mt-2.5 h-14 w-full rounded-lg border border-[#C7DCE6] bg-white px-4 text-sm text-[#061C2B] outline-none transition focus:border-[#35A6D8] focus:ring-2 focus:ring-[#35A6D8]/15"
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

                    Select the financial year for the report
                    you want to create.

                  </p>

                </div>


                <button
                  type="button"
                  onClick={handleCreateReport}
                  disabled={creating}
                  className="mt-[29px] inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#061C2B] px-8 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(6,28,43,0.16)] transition-all hover:-translate-y-0.5 hover:bg-[#0C3044] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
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


        {/* ===================================================
            PREVIOUS REPORTS
        =================================================== */}

        <section className="mt-8">

          <div className="mb-4 flex items-end justify-between">

            <div>

              <div className="flex items-center gap-2.5">

                <div className="flex size-9 items-center justify-center rounded-lg border border-[#CBE2EA] bg-[#EAF5F9]">

                  <ClipboardList className="size-4 text-[#319BCB]" />

                </div>


                <h2 className="text-lg font-bold text-[#061C2B]">
                  Previous reports
                </h2>

              </div>


              <p className="mt-1.5 text-sm text-[#748995]">

                Continue working on a report you already created.

              </p>

            </div>


            {!loadingReports &&
              reports.length > 0 && (

                <span className="rounded-full bg-[#EAF5F9] px-3 py-1 text-[10px] font-semibold text-[#477B95]">

                  {reports.length}{" "}

                  {reports.length === 1
                    ? "report"
                    : "reports"}

                </span>

              )}

          </div>


          <div className="overflow-hidden rounded-2xl border border-[#C9DDE6] bg-white shadow-[0_14px_38px_rgba(6,28,43,0.06)]">

            {/* Loading */}

            {loadingReports ? (

              <div className="flex min-h-32 items-center justify-center">

                <div className="flex items-center gap-3 text-sm text-[#718593]">

                  <div className="flex size-8 items-center justify-center rounded-lg bg-[#EDF6FA]">

                    <FileText className="size-4 animate-pulse text-[#319BCB]" />

                  </div>

                  Loading reports...

                </div>

              </div>


            ) : reports.length === 0 ? (

              /* Empty state */

              <div className="px-6 py-10 text-center">

                <div className="mx-auto flex size-11 items-center justify-center rounded-xl bg-[#EDF6FA]">

                  <FileText className="size-5 text-[#319BCB]" />

                </div>


                <h3 className="mt-3 text-sm font-semibold text-[#061C2B]">

                  No previous reports

                </h3>


                <p className="mx-auto mt-1.5 max-w-sm text-xs leading-5 text-[#7A8C98]">

                  Once you create a BRSR report, it will
                  appear here for continued editing.

                </p>

              </div>


            ) : (

              /* Reports */

              <div className="divide-y divide-[#E2EBEF]">

                {reports.map((report) => (

                  <div
                    key={report.id}
                    className="flex flex-col gap-4 px-5 py-5 transition-colors hover:bg-[#F7FBFC] sm:flex-row sm:items-center sm:justify-between sm:px-6"
                  >

                    {/* Report information */}

                    <div className="flex min-w-0 items-center gap-3.5">

                      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-[#CFE3EB] bg-[#EDF7FA]">

                        <FileText className="size-4 text-[#319BCB]" />

                      </div>


                      <div className="min-w-0">

                        <h3 className="truncate text-sm font-bold text-[#061C2B]">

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


                    {/* Actions */}

                    <div className="flex shrink-0 items-center gap-2">

                      <Link
                        to="/brsr"
                        search={{
                          reportId: report.id,
                        }}
                        className="group inline-flex items-center gap-2 rounded-lg bg-[#35A6D8] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#238DBE] hover:shadow-md"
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


        {/* ===================================================
            WORKSPACE INFORMATION
        =================================================== */}

        <section className="mt-6">

          <div className="flex flex-col gap-3 rounded-xl border border-[#C8E0E9] bg-[#EAF5F9] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-center gap-2.5">

              <ShieldCheck className="size-4 shrink-0 text-[#319BCB]" />

              <p className="text-xs text-[#617986]">

                Your reports remain securely associated with
                your organization workspace.

              </p>

            </div>


            <span className="text-[10px] font-semibold uppercase tracking-wide text-[#3190BB]">

              Organization workspace

            </span>

          </div>

        </section>

      </main>

    </div>
  );
}