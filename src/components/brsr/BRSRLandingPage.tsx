import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  FileText,
  ShieldCheck,
  Database,
  BarChart3,
} from "lucide-react";

const PURPLE = "#7C3AED";
const PURPLE_LIGHT = "#A78BFA";
const PURPLE_DEEP = "#6D28D9";
const INK = "#1A0F2E";
const MUTED = "#6B6480";
const BODY = "#4B4660";
const BORDER = "#ECE9F4";

const GRADIENT =
  "linear-gradient(135deg, #A78BFA 0%, #7C3AED 100%)";

const FEATURES = [
  {
    icon: FileText,
    title: "Structured BRSR Reporting",
    tag: "BRSR DISCLOSURES",
    desc: "Manage BRSR disclosures across Section A, Section B and the nine NGRBC principles.",
  },
  {
    icon: ShieldCheck,
    title: "Evidence & Assurance",
    tag: "VERIFIER READY",
    desc: "Track evidence, validation status and assurance information for every disclosure.",
  },
  {
    icon: Database,
    title: "Centralised Data",
    tag: "SINGLE SOURCE",
    desc: "Keep company information and report data organised inside individual BRSR reports.",
  },
  {
    icon: BarChart3,
    title: "Report Insights",
    tag: "REPORTING",
    desc: "Build complete BRSR reports from structured and traceable reporting data.",
  },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="inline-flex items-center gap-2 rounded-full px-4 py-2"
      style={{ backgroundColor: "#F3EFFC" }}
    >
      <span
        className="h-2 w-2 rounded-full"
        style={{ background: PURPLE }}
      />

      <span
        className="text-xs font-bold tracking-[0.12em]"
        style={{ color: PURPLE_DEEP }}
      >
        {children}
      </span>
    </div>
  );
}

export function BRSRLandingPage() {
  return (
    <div
      className="min-h-screen bg-white"
      style={{ color: INK }}
    >
      {/* HERO */}
      <section className="px-4 py-20 text-center sm:px-6 lg:py-28">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-7">
          <Eyebrow>
            BUSINESS RESPONSIBILITY & SUSTAINABILITY
          </Eyebrow>

          <h1 className="text-5xl font-extrabold leading-tight tracking-tight sm:text-7xl">
            Welcome to{" "}
            <span
              style={{
                background: GRADIENT,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              BRSR.
            </span>
          </h1>

          <p
            className="max-w-2xl text-lg leading-relaxed"
            style={{ color: BODY }}
          >
            A structured platform for preparing, managing and
            maintaining Business Responsibility and Sustainability
            Reports with traceable company data, evidence and
            assurance information.
          </p>

          <Link
            to="/brsr/create-report"
            className="group inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-semibold text-white"
            style={{
              background: GRADIENT,
              boxShadow:
                "0 8px 24px rgba(124,58,237,0.30)",
            }}
          >
            View BRSR Reports

            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </section>

      {/* WHY BRSR */}
      <section className="px-4 py-16 text-center sm:px-6 lg:py-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-6">
          <Eyebrow>WHY BRSR REPORTING?</Eyebrow>

          <h2 className="text-3xl font-extrabold leading-tight sm:text-5xl">
            Responsible business needs{" "}
            <span
              style={{
                background: GRADIENT,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              reliable data.
            </span>
          </h2>

          <p
            className="text-base leading-relaxed"
            style={{ color: BODY }}
          >
            BRSR brings governance, social, environmental and
            responsible business information together in one
            structured reporting workflow.
          </p>
        </div>
      </section>

      {/* FEATURES */}
      <section className="px-4 py-16 sm:px-6 lg:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 text-center">
            <Eyebrow>BRSR PLATFORM</Eyebrow>

            <h2 className="mt-5 text-3xl font-extrabold sm:text-5xl">
              Everything for your{" "}
              <span
                style={{
                  background: GRADIENT,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                BRSR report.
              </span>
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-2xl p-6 transition-all duration-200 hover:-translate-y-1"
                  style={{
                    border: `1px solid ${BORDER}`,
                    boxShadow:
                      "0 12px 40px rgba(124,58,237,0.06)",
                  }}
                >
                  <div
                    className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl text-white"
                    style={{
                      background: GRADIENT,
                      boxShadow:
                        "0 6px 16px rgba(124,58,237,0.25)",
                    }}
                  >
                    <Icon className="size-5" />
                  </div>

                  <h3
                    className="mb-2 text-lg font-extrabold"
                    style={{ color: INK }}
                  >
                    {feature.title}
                  </h3>

                  <p
                    className="mb-4 text-sm leading-relaxed"
                    style={{ color: BODY }}
                  >
                    {feature.desc}
                  </p>

                  <span
                    className="rounded-full px-3 py-1 text-[10px] font-bold tracking-wider"
                    style={{
                      backgroundColor: "#F3EFFC",
                      color: PURPLE_DEEP,
                    }}
                  >
                    {feature.tag}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-16 sm:px-6 lg:pb-24">
        <div
          className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 rounded-3xl px-6 py-8 sm:px-10 lg:flex-row lg:items-center"
          style={{
            background: GRADIENT,
            boxShadow:
              "0 20px 50px rgba(124,58,237,0.30)",
          }}
        >
          <div>
            <h2 className="text-2xl font-extrabold text-white">
              Ready to create your BRSR report?
            </h2>

            <p className="mt-1 text-sm text-white/85">
              Create a report and start entering your company data.
            </p>
          </div>

          <Link
            to="/brsr/create-report"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 font-semibold"
            style={{ color: PURPLE_DEEP }}
          >
            Go to Reports
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}