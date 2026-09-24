import {
  createFileRoute,
  Link,
} from "@tanstack/react-router";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";

import {
  ArrowRight,
  Plus,
} from "lucide-react";

import { useBRSRData } from "@/context/BRSRDataContext";

import {
  getReports,
  type BRSRReport,
} from "@/lib/brsrReports";


export const Route =
  createFileRoute("/brsr/reports")({
    component: ReportsPage,
  });


function ReportsPage() {

  const {
  tenantId: authTenantId,
  loading: authLoading,
} = useAuth();

const {
  tenantId: contextTenantId,
  createNewReport,
} = useBRSRData();

const tenantId =
  authTenantId ||
  contextTenantId ||
  (typeof window !== "undefined"
    ? sessionStorage.getItem(
        "activeTenantLoginId",
      )
    : null);



  const [reports, setReports] =
    useState<BRSRReport[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [creating, setCreating] =
    useState(false);


  /*
   * Load previously created reports
   */
  const loadReports = async () => {

    if (!tenantId) {
      return;
    }

    setLoading(true);

    try {

      const result =
        await getReports(tenantId);

      setReports(result);

    } catch (error) {

      console.error(
        "Failed to load BRSR reports:",
        error,
      );

    } finally {

      setLoading(false);

    }
  };


  /*
   * Load reports when tenant becomes available
   */
 useEffect(() => {
  if (authLoading) return;

  void loadReports();
}, [authLoading, tenantId]);


  /*
   * Create new report
   */
   const handleCreateReport = async () => {
  const activeTenantId =
    tenantId ||
    sessionStorage.getItem(
      "activeTenantLoginId",
    );

  console.log(
    "Creating BRSR report for tenant:",
    activeTenantId,
  );

  if (!activeTenantId) {
    alert(
      "No organization is selected. Please select an organization first.",
    );
    return;
  }

  setCreating(true);

  try {
    const reportId =
      await createNewReport(
        "FY 2025-26",
      );

    console.log(
      "BRSR report created:",
      reportId,
    );

    await loadReports();

    window.location.href =
      `/brsr?reportId=${reportId}`;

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


  return (

    <div className="page-enter">

      <section className="mx-auto max-w-[90rem] px-4 py-12 sm:px-6 lg:px-8">

        {/* Header */}

        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">

          <div>

            <p className="rule-label text-primary">
              BRSR / Reports
            </p>

            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-foreground">
              BRSR Reports
            </h1>

            <p className="mt-3 max-w-2xl text-muted-foreground">
              Open an existing report or create a new reporting period.
            </p>

          </div>


          {/* Create button */}

          <button
            type="button"
            onClick={handleCreateReport}
           disabled={ creating }
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >

            <Plus
              aria-hidden="true"
              className="size-4"
            />

            {creating
              ? "Creating..."
              : "Create New Report"}

          </button>

        </div>


        {/* Reports container */}

        <div
          className="mt-10 overflow-hidden rounded-3xl bg-white"
          style={{
            border:
              "1px solid #ECE9F4",

            boxShadow:
              "0 12px 40px rgba(124,58,237,0.06)",
          }}
        >

          {/* Loading */}

          {loading ? (

            <div className="p-8 text-muted-foreground">

              Loading reports...

            </div>

          ) : reports.length === 0 ? (

            /* No reports */

            <div className="p-8 text-center">

              <div
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl"
                style={{
                  backgroundColor:
                    "#F3EFFC",
                }}
              >

                <Plus
                  className="size-5"
                  style={{
                    color: "#7C3AED",
                  }}
                />

              </div>


              <h2 className="mt-4 text-lg font-semibold text-foreground">
                No reports created yet
              </h2>


              <p className="mt-2 text-muted-foreground">
                Create your first BRSR report below.
              </p>

            </div>

          ) : (

            /* Existing reports */

            <div className="divide-y divide-border">

              {reports.map(
                (report) => (

                  <div
                    key={report.id}
                    className="flex flex-col gap-5 p-6 transition-all duration-200 hover:bg-[#FAF9FE] sm:flex-row sm:items-center sm:justify-between"
                  >

                    <div className="flex items-start gap-4">

                      {/* Icon */}

                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor:
                            "#F3EFFC",
                        }}
                      >

                        <span
                          className="text-lg font-bold"
                          style={{
                            color:
                              "#7C3AED",
                          }}
                        >
                          B
                        </span>

                      </div>


                      {/* Report information */}

                      <div>

                        <h2 className="font-display text-xl font-semibold text-foreground">
                          BRSR Report
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                          {report.reportingPeriod}
                        </p>

                        <p className="mt-1 text-xs capitalize text-muted-foreground">
                          Status:{" "}
                          {report.status}
                        </p>

                      </div>

                    </div>


                    {/* Open report */}

                    <Link
                      to="/brsr"
                      search={{
                        reportId:
                          report.id,
                      }}
                      className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-semibold text-white transition-all hover:-translate-y-0.5"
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

                  </div>

                ),
              )}

            </div>

          )}

        </div>


        {/* Create new report section */}

        <div
          className="mt-8 rounded-3xl bg-white p-8"
          style={{
            border:
              "1px solid #ECE9F4",

            boxShadow:
              "0 12px 40px rgba(124,58,237,0.06)",
          }}
        >

          <h2 className="text-xl font-bold text-foreground">
            Create New Report
          </h2>

          <p className="mt-2 text-muted-foreground">
            Start a new BRSR reporting period.
          </p>


          <label
            htmlFor="reporting-period"
            className="mt-6 block text-sm font-semibold text-foreground"
          >
            Reporting Period
          </label>


          <select
            id="reporting-period"
            defaultValue="FY 2025-26"
            className="mt-3 w-full rounded-xl border px-4 py-3 outline-none"
            style={{
              borderColor:
                "#ECE9F4",
              color:
                "#1A0F2E",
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
            disabled={
              creating ||
              !tenantId
            }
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

      </section>

    </div>

  );
}