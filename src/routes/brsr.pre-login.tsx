import {
  createFileRoute,
  useNavigate,
} from "@tanstack/react-router";
import {
  ArrowRight,
  ClipboardCheck,
  Database,
  FileCheck,
  ShieldCheck,
} from "lucide-react";

export const Route = createFileRoute("/brsr/pre-login")({
  component: BRSRPreLogin,
});

function BRSRPreLogin() {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate({
      to: "/brsr/login",
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#071B2B]">

      {/* =========================================================
          HERO
      ========================================================= */}
      <section className="relative overflow-hidden border-b border-[#DCE7EF] bg-white">
        <div className="absolute inset-x-0 top-0 h-1 bg-[#5BA9D6]" />

        <div className="mx-auto max-w-6xl px-6 py-16 lg:px-10 lg:py-20">
          <div className="mx-auto max-w-4xl text-center">

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#C9DCE8] bg-[#F0F7FB] px-4 py-2">
              <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />

              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#28688F]">
                BRSR REPORTING PLATFORM
              </span>
            </div>

            <h1 className="text-4xl font-bold leading-[1.05] tracking-tight text-[#071B2B] sm:text-5xl lg:text-6xl">
              Business Responsibility
              <br />
              and Sustainability
              <br />
              <span className="text-[#4D9AC6]">
                Reporting
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-3xl text-base leading-7 text-[#587184] sm:text-lg">
              A centralized platform for managing BRSR disclosures,
              supporting data, evidence and reporting information across
              your organization.
            </p>

            <button
              type="button"
              onClick={handleGetStarted}
              className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#5BA9D6] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#5BA9D6]/20 transition-all hover:-translate-y-0.5 hover:bg-[#4D9AC6] focus:outline-none focus:ring-2 focus:ring-[#7DC4F5] focus:ring-offset-2"
            >
              Get Started
              <ArrowRight className="size-4" />
            </button>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#718798]">
              <span>9 BRSR Principles</span>

              <span className="hidden h-1 w-1 rounded-full bg-[#9DB8CA] sm:block" />

              <span>Evidence-ready reporting</span>

              <span className="hidden h-1 w-1 rounded-full bg-[#9DB8CA] sm:block" />

              <span>Organization-level access</span>
            </div>

          </div>
        </div>
      </section>


      {/* =========================================================
          WHY BRSR
      ========================================================= */}
      <section className="bg-[#F8FAFC] px-6 py-14 lg:px-10 lg:py-18">
        <div className="mx-auto max-w-4xl text-center">

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#C9DCE8] bg-white px-4 py-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5BA9D6]" />

            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#28688F]">
              WHY BRSR REPORTING?
            </span>
          </div>

          <h2 className="text-4xl font-bold tracking-tight text-[#071B2B] sm:text-5xl">
            Structured reporting.
            <br />
            <span className="text-[#4D9AC6]">
              Better transparency.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-base leading-7 text-[#587184]">
            BRSR reporting brings together information about an
            organization's environmental, social and governance practices.
            A structured reporting process helps teams organize disclosures,
            supporting information and evidence in a consistent way.
          </p>

          <p className="mx-auto mt-4 max-w-3xl text-sm leading-6 text-[#718798]">
            Keep reporting information organized, traceable and connected
            to the organization throughout the reporting lifecycle.
          </p>

          <div className="mx-auto mt-8 grid max-w-3xl gap-3 text-left sm:grid-cols-3">

            <div className="rounded-xl border border-[#D6E3EB] bg-white p-4">
              <p className="text-sm font-semibold text-[#071B2B]">
                Structured
              </p>

              <p className="mt-1 text-xs leading-5 text-[#718798]">
                Keep disclosures organized by reporting area.
              </p>
            </div>

            <div className="rounded-xl border border-[#D6E3EB] bg-white p-4">
              <p className="text-sm font-semibold text-[#071B2B]">
                Traceable
              </p>

              <p className="mt-1 text-xs leading-5 text-[#718798]">
                Connect information with supporting evidence.
              </p>
            </div>

            <div className="rounded-xl border border-[#D6E3EB] bg-white p-4">
              <p className="text-sm font-semibold text-[#071B2B]">
                Centralized
              </p>

              <p className="mt-1 text-xs leading-5 text-[#718798]">
                Keep reporting information within one workspace.
              </p>
            </div>

          </div>
        </div>
      </section>


      {/* =========================================================
          WHAT IS BRSR
      ========================================================= */}
      <section className="px-6 py-6 lg:px-10">
        <div className="mx-auto max-w-5xl rounded-3xl border border-[#D6E3EB] bg-white px-7 py-10 shadow-[0_16px_45px_rgba(7,27,43,0.05)] sm:px-12 lg:py-12">

          <div className="mx-auto max-w-4xl text-center">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#C9DCE8] bg-[#F0F7FB] px-4 py-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5BA9D6]" />

              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#28688F]">
                WHAT IS BRSR?
              </span>
            </div>

            <h2 className="text-3xl font-bold leading-tight text-[#071B2B] sm:text-4xl">
              A structured approach to
              <br />
              <span className="text-[#4D9AC6]">
                business responsibility reporting.
              </span>
            </h2>

            <p className="mx-auto mt-5 max-w-3xl text-sm leading-7 text-[#587184] sm:text-base">
              The BRSR framework brings together disclosures covering
              environmental, social and governance-related aspects of
              business operations. The reporting process requires teams
              to collect, organize, review and maintain relevant information
              across multiple areas of the organization.
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-2">
              <span className="rounded-full bg-[#F0F7FB] px-3 py-1.5 text-xs font-medium text-[#28688F]">
                Environmental
              </span>

              <span className="rounded-full bg-[#F0F7FB] px-3 py-1.5 text-xs font-medium text-[#28688F]">
                Social
              </span>

              <span className="rounded-full bg-[#F0F7FB] px-3 py-1.5 text-xs font-medium text-[#28688F]">
                Governance
              </span>

              <span className="rounded-full bg-[#F0F7FB] px-3 py-1.5 text-xs font-medium text-[#28688F]">
                Evidence &amp; disclosures
              </span>
            </div>

          </div>
        </div>
      </section>


      {/* =========================================================
          PLATFORM FEATURES
      ========================================================= */}
      <section className="px-6 py-12 lg:px-10 lg:py-16">
        <div className="mx-auto max-w-6xl">

          <div className="mx-auto max-w-3xl text-center">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#C9DCE8] bg-white px-4 py-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5BA9D6]" />

              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#28688F]">
                PLATFORM FEATURES
              </span>
            </div>

            <h2 className="text-4xl font-bold tracking-tight text-[#071B2B] sm:text-5xl">
              Everything you need for
              <br />
              <span className="text-[#4D9AC6]">
                BRSR reporting.
              </span>
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-6 text-[#718798] sm:text-base">
              A centralized workspace designed to help organizations
              manage reporting information from data collection through
              review and submission.
            </p>

          </div>


          <div className="mt-8 grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {/* Card 1 */}
            <div className="group flex h-full flex-col rounded-2xl border border-[#D6E3EB] bg-white p-5 transition-all hover:-translate-y-1 hover:border-[#9CC9E2] hover:shadow-[0_18px_40px_rgba(7,27,43,0.08)]">

              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-[#C9DCE8] bg-[#F0F7FB]">
                <ClipboardCheck className="size-5 text-[#4D9AC6]" />
              </div>

              <h3 className="text-lg font-bold text-[#071B2B]">
                Structured Disclosures
              </h3>

              <p className="mt-3 text-sm leading-6 text-[#718798]">
                Organize BRSR disclosures across sections and reporting
                areas with a structured data-entry workflow.
              </p>

              <div className="mt-auto inline-flex w-fit rounded-full bg-[#F0F7FB] px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#28688F]">
                Organized reporting
              </div>
            </div>


            {/* Card 2 */}
            <div className="group flex h-full flex-col rounded-2xl border border-[#D6E3EB] bg-white p-5 transition-all hover:-translate-y-1 hover:border-[#9CC9E2] hover:shadow-[0_18px_40px_rgba(7,27,43,0.08)]">

              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-[#C9DCE8] bg-[#F0F7FB]">
                <Database className="size-5 text-[#4D9AC6]" />
              </div>

              <h3 className="text-lg font-bold text-[#071B2B]">
                Centralized Data
              </h3>

              <p className="mt-3 text-sm leading-6 text-[#718798]">
                Keep reporting information associated with your organization
                and accessible through a centralized workspace.
              </p>

              <div className="mt-auto inline-flex w-fit rounded-full bg-[#F0F7FB] px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#28688F]">
                Centralized workspace
              </div>
            </div>


            {/* Card 3 */}
            <div className="group flex h-full flex-col rounded-2xl border border-[#D6E3EB] bg-white p-5 transition-all hover:-translate-y-1 hover:border-[#9CC9E2] hover:shadow-[0_18px_40px_rgba(7,27,43,0.08)]">

              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-[#C9DCE8] bg-[#F0F7FB]">
                <FileCheck className="size-5 text-[#4D9AC6]" />
              </div>

              <h3 className="text-lg font-bold text-[#071B2B]">
                Evidence Management
              </h3>

              <p className="mt-3 text-sm leading-6 text-[#718798]">
                Maintain supporting information and evidence alongside
                the relevant reporting disclosures.
              </p>

              <div className="mt-auto inline-flex w-fit rounded-full bg-[#F0F7FB] px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#28688F]">
                Evidence ready
              </div>
            </div>


            {/* Card 4 */}
            <div className="group flex h-full flex-col rounded-2xl border border-[#D6E3EB] bg-white p-5 transition-all hover:-translate-y-1 hover:border-[#9CC9E2] hover:shadow-[0_18px_40px_rgba(7,27,43,0.08)]">

              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-[#C9DCE8] bg-[#F0F7FB]">
                <ShieldCheck className="size-5 text-[#4D9AC6]" />
              </div>

              <h3 className="text-lg font-bold text-[#071B2B]">
                Controlled Access
              </h3>

              <p className="mt-3 text-sm leading-6 text-[#718798]">
                Keep organizational reporting data within its dedicated
                tenant and workspace.
              </p>

              <div className="mt-auto inline-flex w-fit rounded-full bg-[#F0F7FB] px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#28688F]">
                Organization access
              </div>
            </div>

          </div>
        </div>
      </section>


      {/* =========================================================
          FINAL CTA
      ========================================================= */}
      <section className="px-6 pb-10 lg:px-10 lg:pb-14">
        <div className="mx-auto max-w-6xl">

          <div className="overflow-hidden rounded-2xl border border-[#16384F] bg-[#0A2235] shadow-[0_18px_45px_rgba(7,27,43,0.12)]">

            <div className="flex flex-col gap-7 px-7 py-9 sm:px-10 lg:flex-row lg:items-center lg:justify-between lg:px-12 lg:py-10">

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7DC4F5]">
                  BRSR REPORTING PLATFORM
                </p>

                <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
                  Ready to begin your
                  <br className="hidden sm:block" />
                  BRSR reporting journey?
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-6 text-[#9DB8CA]">
                  Create and manage your organization's reporting information
                  through one centralized workspace.
                </p>
              </div>

              <button
                type="button"
                onClick={handleGetStarted}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-6 py-3.5 text-sm font-semibold text-[#0A2235] transition-all hover:-translate-y-0.5 hover:bg-[#EAF5FB]"
              >
                Get Started
                <ArrowRight className="size-4" />
              </button>

            </div>
          </div>

        </div>
      </section>

    </div>
  );
}