import { createFileRoute } from "@tanstack/react-router";
import { Printer } from "lucide-react";
import { useState } from "react";

import { exportBRSRPdf } from "@/utils/exportBRSRPdf";

import { useBRSRData } from "@/context/BRSRDataContext";

import { DisclosureList } from "@/components/brsr/DisclosureList";

import { PageHeader } from "@/components/brsr/PageHeader";

import { generalDisclosureGroups } from "@/data/generalDisclosures";

import {
  governanceDisclosures,
  matrixQuestions,
} from "@/data/managementProcess";

import { allPrincipleContent } from "@/data/principles";

import { PRINCIPLES, report } from "@/data/report";

export const Route = createFileRoute("/brsr/executive-summary")({
  head: () => ({
    meta: [
      {
        title: "BRSR Report — ReUrja Responsibility Report",
      },
      {
        name: "description",
        content:
          "Complete BRSR report containing Section A, Section B and Section C Principles 1–9.",
      },
      {
        property: "og:title",
        content: "BRSR Report — ReUrja Responsibility Report",
      },
      {
        property: "og:description",
        content:
          "Complete BRSR report containing Section A, Section B and Section C Principles 1–9.",
      },
      {
        property: "og:type",
        content: "article",
      },
      {
        name: "twitter:card",
        content: "summary_large_image",
      },
    ],

    links: [
      {
        rel: "canonical",
        href: "/brsr/executive-summary",
      },
    ],
  }),

  component: ExecutiveSummaryPage,
});

function ReportSectionHeading({
  number,
  title,
}: {
  number: string;
  title: string;
}) {
  return (
    <div className="border-b-2 border-primary pb-3">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-primary">
        {number}
      </p>

      <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-foreground">
        {title}
      </h2>
    </div>
  );
}

function CollapsibleReportSection({
  title,
  description,
  expanded,
  onToggle,
  children,
}: {
  title: string;
  description: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-surface-subtle"
      >
        <div>
          <h2 className="font-display text-xl font-bold text-foreground">
            {title}
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            {description}
          </p>
        </div>

        <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-primary">
          {expanded ? "−" : "+"}
        </span>
      </button>

      {expanded && (
        <div className="border-t border-border p-5">
          {children}
        </div>
      )}
    </section>
  );
}

function MatrixReportTable() {
  const { data } = useBRSRData();

  return (
    <figure className="mt-6">
      <div className="overflow-x-auto rounded-xl border border-border bg-white">
        <table className="w-full min-w-[64rem] border-collapse text-left text-sm">
          <thead className="bg-[#082033] text-white">
            <tr>
              <th className="w-[20%] px-4 py-3 text-xs font-semibold uppercase tracking-wide">
                Disclosure
              </th>

              {PRINCIPLES.map((principle) => (
                <th
                  key={principle.number}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide"
                >
                  P{principle.number}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {matrixQuestions.map((question) => (
              <tr
                key={question.id}
                className="border-t border-border align-top even:bg-surface-subtle/40"
              >
                <td className="px-4 py-4">
                  <p className="font-mono text-xs text-muted-foreground">
                    {question.number}
                  </p>

                  <p className="mt-1 font-medium text-foreground">
                    {question.shortLabel}
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {question.question}
                  </p>
                </td>

                {PRINCIPLES.map((principle) => {
                  const cellKey = `${question.id}-P${principle.number}`;

                  const value = data.matrixResponses[cellKey] ?? "";

                  return (
                    <td
                      key={cellKey}
                      className="px-4 py-4 align-top"
                    >
                      <div className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
                        {value.trim() ? value : "Not supplied"}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <figcaption className="mt-2 text-xs leading-relaxed text-muted-foreground">
        Policy and management process information reported across
        Principles 1–9.
      </figcaption>
    </figure>
  );
}

function EntityInformation() {
  const { data } = useBRSRData();

  const entityDetails =
    data.tableResponses["A-I-1"] ?? {};

  const getEntityValue = (
    particular: string,
    fallback: string,
  ) => {
    return (
      entityDetails[`${particular}.response`] || fallback
    );
  };

  const profile: Array<[string, string]> = [
    [
      "Reporting entity",
      getEntityValue(
        "Name of the entity",
        "Not supplied",
      ),
    ],
    [
      "Operating brand",
      report.brand,
    ],
    [
      "Registered office",
      getEntityValue(
        "Registered office address",
        "Not supplied",
      ),
    ],
    [
      "Contact",
      getEntityValue(
        "E-mail",
        "Not supplied",
      ),
    ],
    [
      "Reporting period",
      getEntityValue(
        "Financial year for which reporting is being done",
        report.reportingYearLabel,
      ),
    ],
    [
      "Reporting basis",
      report.basis,
    ],
    [
      "Reporting boundary",
      getEntityValue(
        "Reporting boundary (standalone or consolidated)",
        "Not supplied",
      ),
    ],
    [
      "Independent assurance",
      getEntityValue(
        "Name of assessment or assurance provider",
        "Not supplied",
      ),
    ],
  ];

  return (
    <section
      aria-labelledby="report-information"
      className="space-y-5"
    >
      <ReportSectionHeading
        number="REPORT"
        title="Entity and Report Information"
      />

      <dl className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2">
        {profile.map(([label, value]) => (
          <div
            key={label}
            className="bg-surface p-4"
          >
            <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {label}
            </dt>

            <dd className="mt-1.5 whitespace-pre-wrap break-words text-[0.95rem] leading-relaxed text-foreground">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function ExecutiveSummaryPage() {
  const { data, identity } = useBRSRData();

  const [expandedSections, setExpandedSections] = useState({
    A: false,
    B: false,
    C: false,
  });

  const toggleSection = (section: "A" | "B" | "C") => {
    setExpandedSections((previous) => ({
      ...previous,
      [section]: !previous[section],
    }));
  };

  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="BRSR Report"
        title={report.brand}
        lead={`Complete BRSR-aligned report for ${report.reportingYearLabel}. This report consolidates Section A, Section B and Section C Principles 1–9 into one print-ready document.`}
        meta={
          <button
            type="button"
            onClick={() => {
              const disclosures = [
                ...generalDisclosureGroups.flatMap(
                  (group) => group.disclosures,
                ),
                ...governanceDisclosures,
                ...allPrincipleContent.flatMap((principle) => [
                  ...principle.essential,
                  ...principle.leadership,
                ]),
              ];

              if (!identity) {
                console.error(
                  "No active BRSR report selected.",
                );
                return;
              }

              void exportBRSRPdf({
                disclosures,
                data,
                tenantId: identity.tenantId,
                reportId: identity.reportId,
                contextLabel: "BRSR Report",
                companyName:
  sessionStorage.getItem("activeTenantName") ||
  report.brand,
                reportingPeriod:
                  report.reportingYearLabel,
              });
            }}
            className="no-print inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
          >
            <Printer
              aria-hidden="true"
              className="size-4"
            />
            Print / Save as PDF
          </button>
        }
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        {/* =====================================================
            REPORT INFORMATION
        ====================================================== */}

        <EntityInformation />

        {/* =====================================================
            SECTION A
        ====================================================== */}

        <CollapsibleReportSection
  title="Section A: General Disclosures"
  description="Entity details, products, services, and operations"
  expanded={expandedSections.A}
  onToggle={() => toggleSection("A")}
>
          <ReportSectionHeading
            number="SECTION A"
            title="General Disclosures"
          />

          <div className="space-y-10">
            {generalDisclosureGroups.map(
              (group) => (
                <section
                  key={group.id}
                  id={`report-${group.id}`}
                  className="space-y-4"
                >
                  <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                      {group.id}
                    </p>

                    <h3 className="mt-1 font-display text-2xl font-bold text-foreground">
                      {group.title}
                    </h3>
                  </div>

                  <DisclosureList
                    disclosures={group.disclosures}
                    contextLabel={`BRSR Report · Section A · ${group.title}`}
                    expandAll={false}
                    readOnly={true}
                  />
                </section>
              ),
            )}
          </div>
        </CollapsibleReportSection>

        {/* =====================================================
            SECTION B
        ====================================================== */}

        <CollapsibleReportSection
          title="Section B: Management and Process Disclosures"
          description="Policy and management process disclosures"
          expanded={expandedSections.B}
          onToggle={() => toggleSection("B")}
        >
          <ReportSectionHeading
            number="SECTION B"
            title="Management and Process Disclosures"
          />

          <section
            aria-labelledby="section-b-matrix"
            className="space-y-4"
          >
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                B.1 – B.6
              </p>

              <h3 className="mt-1 font-display text-2xl font-bold text-foreground">
                Policy and Management Process Matrix
              </h3>

              <p className="mt-2 max-w-4xl text-sm leading-relaxed text-muted-foreground">
                Policy and management process disclosures
                mapped across the nine NGRBC principles.
              </p>
            </div>

            <MatrixReportTable />
          </section>

          <section
            aria-labelledby="section-b-governance"
            className="space-y-4"
          >
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                B.7 – B.12
              </p>

              <h3 className="mt-1 font-display text-2xl font-bold text-foreground">
                Governance, Leadership and Oversight
              </h3>
            </div>

            <DisclosureList
              disclosures={governanceDisclosures}
              contextLabel="BRSR Report · Section B · Governance, leadership and oversight"
              expandAll={false}
              readOnly={true}
            />
          </section>
        </CollapsibleReportSection>

        {/* =====================================================
            SECTION C
        ====================================================== */}

        <CollapsibleReportSection
          title="Section C: Principle-wise Performance Disclosures"
          description="Performance disclosures for each principle"
          expanded={expandedSections.C}
          onToggle={() => toggleSection("C")}
        >
          <ReportSectionHeading
            number="SECTION C"
            title="Principle-wise Performance Disclosures"
          />

          {allPrincipleContent.map(
            (principle) => {
              const principleNumber =
                principle.meta.number;

              return (
                <section
                  key={principleNumber}
                  id={`principle-${principleNumber}`}
                  className="space-y-6"
                >
                  <div className="rounded-xl border border-border bg-surface p-5">
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                      Principle {principleNumber}
                    </p>

                    <h3 className="mt-1 font-display text-2xl font-bold text-foreground">
                      {
                        PRINCIPLES.find(
                          (p) =>
                            p.number ===
                            principleNumber,
                        )?.title ??
                          `Principle ${principleNumber}`
                      }
                    </h3>
                  </div>

                  {principle.essential.length >
                  0 ? (
                    <section className="space-y-4">
                      <div>
                        <h4 className="font-display text-xl font-bold text-foreground">
                          Essential Indicators
                        </h4>

                        <p className="mt-1 text-sm text-muted-foreground">
                          Essential disclosures for Principle{" "}
                          {principleNumber}.
                        </p>
                      </div>

                      <DisclosureList
                        disclosures={
                          principle.essential
                        }
                        contextLabel={`BRSR Report · Principle ${principleNumber} · Essential`}
                        expandAll={false}
                        readOnly={true}
                      />
                    </section>
                  ) : null}

                  {principle.leadership.length >
                  0 ? (
                    <section className="space-y-4">
                      <div>
                        <h4 className="font-display text-xl font-bold text-foreground">
                          Leadership Indicators
                        </h4>

                        <p className="mt-1 text-sm text-muted-foreground">
                          Leadership disclosures for Principle{" "}
                          {principleNumber}.
                        </p>
                      </div>

                      <DisclosureList
                        disclosures={
                          principle.leadership
                        }
                        contextLabel={`BRSR Report · Principle ${principleNumber} · Leadership`}
                        expandAll={false}
                        readOnly={true}
                      />
                    </section>
                  ) : null}
                </section>
              );
            },
          )}
        </CollapsibleReportSection>

        {/* =====================================================
            REPORT END
        ====================================================== */}

        <section className="border-t border-border pt-8">
          <p className="text-xs leading-relaxed text-muted-foreground">
            {report.notice}
          </p>

          <p className="mt-2 text-xs text-muted-foreground">
            Reporting basis: {report.basis}
          </p>
        </section>
      </main>
    </div>
  );
}