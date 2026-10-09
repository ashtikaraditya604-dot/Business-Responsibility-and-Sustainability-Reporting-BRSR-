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
        <div className="min-h-screen bg-[#F4F3EF] text-[#082234]">

            {/* =========================================================
                HERO
            ========================================================= */}

            <section className="relative overflow-hidden bg-[#061C2B]">

                {/* Top accent line */}
                <div className="absolute inset-x-0 top-0 h-[3px] bg-[#35A6D8]" />

                {/* Subtle background grid */}
                <div
                    className="pointer-events-none absolute inset-0 opacity-[0.16]"
                    style={{
                        backgroundImage:
                            "linear-gradient(rgba(110,190,225,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(110,190,225,0.18) 1px, transparent 1px)",
                        backgroundSize: "72px 72px",
                    }}
                />

                {/* Decorative glow */}
                <div className="pointer-events-none absolute -right-40 top-20 h-[420px] w-[420px] rounded-full bg-[#2388B8]/10 blur-3xl" />

                <div className="relative mx-auto max-w-6xl px-6 py-20 lg:px-10 lg:py-24">

                    <div className="mx-auto max-w-4xl text-center">

                        {/* Label */}

                        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#31566B] bg-[#0B2A3D] px-4 py-2">

                            <span className="h-1.5 w-1.5 rounded-full bg-[#F3A44A]" />

                            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8BC7DF]">
                                BRSR REPORTING PLATFORM
                            </span>

                        </div>


                        {/* Heading */}

                        <h1 className="text-4xl font-extrabold leading-[0.98] tracking-[-0.035em] text-[#F8FAFB] sm:text-5xl lg:text-[64px]">

                            Business Responsibility

                            <br />

                            and Sustainability

                            <br />

                            <span className="text-[#43A9D8]">
                                Reporting
                            </span>

                        </h1>


                        {/* Description */}

                        <p className="mx-auto mt-7 max-w-2xl text-sm leading-7 text-[#A9BFCC] sm:text-base">

                            A centralized platform for managing BRSR disclosures,
                            supporting data, evidence and reporting information
                            across your organization.

                        </p>


                        {/* CTA */}

                        <button
                            type="button"
                            onClick={handleGetStarted}
                            className="mt-9 inline-flex items-center gap-2 rounded-lg bg-[#35A6D8] px-7 py-3.5 text-sm font-bold text-[#061C2B] shadow-[0_8px_28px_rgba(53,166,216,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#55B7E3] hover:shadow-[0_12px_32px_rgba(53,166,216,0.28)] focus:outline-none focus:ring-2 focus:ring-[#67C4EA] focus:ring-offset-2 focus:ring-offset-[#061C2B]"
                        >

                            Get Started

                            <ArrowRight className="size-4" />

                        </button>


                        {/* Supporting points */}

                        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] font-medium text-[#829DAC]">

                            <span>
                                9 BRSR Principles
                            </span>

                            <span className="h-1 w-1 rounded-full bg-[#4B6C7D]" />

                            <span>
                                Evidence-ready reporting
                            </span>

                            <span className="h-1 w-1 rounded-full bg-[#4B6C7D]" />

                            <span>
                                Organization-level access
                            </span>

                        </div>

                    </div>

                </div>

            </section>


            {/* =========================================================
                WHY BRSR
            ========================================================= */}

            <section className="bg-[#F4F3EF] px-6 py-16 lg:px-10 lg:py-20">

                <div className="mx-auto max-w-4xl text-center">

                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D2E0E6] bg-[#FAFBFA] px-4 py-2">

                        <span className="h-1.5 w-1.5 rounded-full bg-[#35A6D8]" />

                        <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#287A9F]">
                            WHY BRSR REPORTING?
                        </span>

                    </div>


                    <h2 className="text-3xl font-extrabold tracking-[-0.025em] text-[#082234] sm:text-4xl lg:text-5xl">

                        Structured reporting.

                        <br />

                        <span className="text-[#319BCB]">
                            Better transparency.
                        </span>

                    </h2>


                    <p className="mx-auto mt-6 max-w-3xl text-sm leading-7 text-[#566F7E] sm:text-base">

                        BRSR reporting brings together information about an
                        organization's environmental, social and governance practices.
                        A structured reporting process helps teams organize disclosures,
                        supporting information and evidence in a consistent way.

                    </p>


                    <p className="mx-auto mt-4 max-w-3xl text-xs leading-6 text-[#718692] sm:text-sm">

                        Keep reporting information organized, traceable and connected
                        to the organization throughout the reporting lifecycle.

                    </p>


                    {/* Information cards */}

                    <div className="mx-auto mt-9 grid max-w-3xl gap-3 text-left sm:grid-cols-3">

                        <div className="rounded-xl border border-[#D7E2E7] bg-[#FBFCFB] p-5 transition-shadow hover:shadow-[0_10px_25px_rgba(8,34,52,0.06)]">

                            <p className="text-sm font-bold text-[#082234]">
                                Structured
                            </p>

                            <p className="mt-2 text-xs leading-5 text-[#718692]">
                                Keep disclosures organized by reporting area.
                            </p>

                        </div>


                        <div className="rounded-xl border border-[#D7E2E7] bg-[#FBFCFB] p-5 transition-shadow hover:shadow-[0_10px_25px_rgba(8,34,52,0.06)]">

                            <p className="text-sm font-bold text-[#082234]">
                                Traceable
                            </p>

                            <p className="mt-2 text-xs leading-5 text-[#718692]">
                                Connect information with supporting evidence.
                            </p>

                        </div>


                        <div className="rounded-xl border border-[#D7E2E7] bg-[#FBFCFB] p-5 transition-shadow hover:shadow-[0_10px_25px_rgba(8,34,52,0.06)]">

                            <p className="text-sm font-bold text-[#082234]">
                                Centralized
                            </p>

                            <p className="mt-2 text-xs leading-5 text-[#718692]">
                                Keep reporting information within one workspace.
                            </p>

                        </div>

                    </div>

                </div>

            </section>


            {/* =========================================================
                WHAT IS BRSR
            ========================================================= */}

            <section className="bg-[#F4F3EF] px-6 pb-8 lg:px-10">

                <div className="mx-auto max-w-5xl rounded-[24px] border border-[#D4E0E5] bg-[#FBFCFB] px-7 py-11 shadow-[0_14px_40px_rgba(8,34,52,0.055)] sm:px-12 lg:py-13">

                    <div className="mx-auto max-w-4xl text-center">

                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D2E0E6] bg-[#EEF7FA] px-4 py-2">

                            <span className="h-1.5 w-1.5 rounded-full bg-[#35A6D8]" />

                            <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#287A9F]">
                                WHAT IS BRSR?
                            </span>

                        </div>


                        <h2 className="text-3xl font-extrabold leading-tight tracking-[-0.02em] text-[#082234] sm:text-4xl">

                            A structured approach to

                            <br />

                            <span className="text-[#319BCB]">
                                business responsibility reporting.
                            </span>

                        </h2>


                        <p className="mx-auto mt-6 max-w-3xl text-sm leading-7 text-[#566F7E] sm:text-base">

                            The BRSR framework brings together disclosures covering
                            environmental, social and governance-related aspects of
                            business operations. The reporting process requires teams
                            to collect, organize, review and maintain relevant information
                            across multiple areas of the organization.

                        </p>


                        {/* Tags */}

                        <div className="mt-8 flex flex-wrap justify-center gap-2">

                            <span className="rounded-full border border-[#CFE2EA] bg-[#EEF7FA] px-3.5 py-1.5 text-xs font-semibold text-[#287A9F]">
                                Environmental
                            </span>

                            <span className="rounded-full border border-[#CFE2EA] bg-[#EEF7FA] px-3.5 py-1.5 text-xs font-semibold text-[#287A9F]">
                                Social
                            </span>

                            <span className="rounded-full border border-[#CFE2EA] bg-[#EEF7FA] px-3.5 py-1.5 text-xs font-semibold text-[#287A9F]">
                                Governance
                            </span>

                            <span className="rounded-full border border-[#CFE2EA] bg-[#EEF7FA] px-3.5 py-1.5 text-xs font-semibold text-[#287A9F]">
                                Evidence &amp; disclosures
                            </span>

                        </div>

                    </div>

                </div>

            </section>


            {/* =========================================================
                PLATFORM FEATURES
            ========================================================= */}

            <section className="bg-[#F4F3EF] px-6 py-14 lg:px-10 lg:py-18">

                <div className="mx-auto max-w-6xl">

                    <div className="mx-auto max-w-3xl text-center">

                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D2E0E6] bg-[#FAFBFA] px-4 py-2">

                            <span className="h-1.5 w-1.5 rounded-full bg-[#35A6D8]" />

                            <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#287A9F]">
                                PLATFORM FEATURES
                            </span>

                        </div>


                        <h2 className="text-3xl font-extrabold tracking-[-0.025em] text-[#082234] sm:text-4xl lg:text-5xl">

                            Everything you need for

                            <br />

                            <span className="text-[#319BCB]">
                                BRSR reporting.
                            </span>

                        </h2>


                        <p className="mx-auto mt-5 max-w-2xl text-sm leading-6 text-[#718692] sm:text-base">

                            A centralized workspace designed to help organizations
                            manage reporting information from data collection through
                            review and submission.

                        </p>

                    </div>


                    {/* Feature cards */}

                    <div className="mt-9 grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4">


                        {/* Card 1 */}

                        <div className="group flex h-full flex-col rounded-2xl border border-[#D4E0E5] bg-[#FBFCFB] p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[#83C2DE] hover:shadow-[0_16px_35px_rgba(8,34,52,0.08)]">

                            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-[#CFE2EA] bg-[#EEF7FA]">

                                <ClipboardCheck className="size-5 text-[#319BCB]" />

                            </div>

                            <h3 className="text-base font-extrabold text-[#082234]">
                                Structured Disclosures
                            </h3>

                            <p className="mt-3 text-sm leading-6 text-[#718692]">

                                Organize BRSR disclosures across sections and reporting
                                areas with a structured data-entry workflow.

                            </p>

                            <div className="mt-auto pt-5">

                                <span className="inline-flex rounded-full bg-[#EEF7FA] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[#287A9F]">
                                    Organized reporting
                                </span>

                            </div>

                        </div>


                        {/* Card 2 */}

                        <div className="group flex h-full flex-col rounded-2xl border border-[#D4E0E5] bg-[#FBFCFB] p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[#83C2DE] hover:shadow-[0_16px_35px_rgba(8,34,52,0.08)]">

                            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-[#CFE2EA] bg-[#EEF7FA]">

                                <Database className="size-5 text-[#319BCB]" />

                            </div>

                            <h3 className="text-base font-extrabold text-[#082234]">
                                Centralized Data
                            </h3>

                            <p className="mt-3 text-sm leading-6 text-[#718692]">

                                Keep reporting information associated with your organization
                                and accessible through a centralized workspace.

                            </p>

                            <div className="mt-auto pt-5">

                                <span className="inline-flex rounded-full bg-[#EEF7FA] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[#287A9F]">
                                    Centralized workspace
                                </span>

                            </div>

                        </div>


                        {/* Card 3 */}

                        <div className="group flex h-full flex-col rounded-2xl border border-[#D4E0E5] bg-[#FBFCFB] p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[#83C2DE] hover:shadow-[0_16px_35px_rgba(8,34,52,0.08)]">

                            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-[#CFE2EA] bg-[#EEF7FA]">

                                <FileCheck className="size-5 text-[#319BCB]" />

                            </div>

                            <h3 className="text-base font-extrabold text-[#082234]">
                                Evidence Management
                            </h3>

                            <p className="mt-3 text-sm leading-6 text-[#718692]">

                                Maintain supporting information and evidence alongside
                                the relevant reporting disclosures.

                            </p>

                            <div className="mt-auto pt-5">

                                <span className="inline-flex rounded-full bg-[#EEF7FA] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[#287A9F]">
                                    Evidence ready
                                </span>

                            </div>

                        </div>


                        {/* Card 4 */}

                        <div className="group flex h-full flex-col rounded-2xl border border-[#D4E0E5] bg-[#FBFCFB] p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[#83C2DE] hover:shadow-[0_16px_35px_rgba(8,34,52,0.08)]">

                            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-[#CFE2EA] bg-[#EEF7FA]">

                                <ShieldCheck className="size-5 text-[#319BCB]" />

                            </div>

                            <h3 className="text-base font-extrabold text-[#082234]">
                                Controlled Access
                            </h3>

                            <p className="mt-3 text-sm leading-6 text-[#718692]">

                                Keep organizational reporting data within its dedicated
                                tenant and workspace.

                            </p>

                            <div className="mt-auto pt-5">

                                <span className="inline-flex rounded-full bg-[#EEF7FA] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[#287A9F]">
                                    Organization access
                                </span>

                            </div>

                        </div>

                    </div>

                </div>

            </section>


            {/* =========================================================
                FINAL CTA
            ========================================================= */}

            <section className="bg-[#F4F3EF] px-6 pb-12 lg:px-10 lg:pb-16">

                <div className="mx-auto max-w-6xl">

                    <div className="relative overflow-hidden rounded-2xl border border-[#173B51] bg-[#082234] shadow-[0_20px_50px_rgba(8,34,52,0.15)]">

                        {/* CTA accent */}

                        <div className="absolute inset-x-0 top-0 h-[2px] bg-[#35A6D8]" />

                        <div className="relative flex flex-col gap-7 px-7 py-10 sm:px-10 lg:flex-row lg:items-center lg:justify-between lg:px-12 lg:py-11">

                            <div>

                                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#57B5DE]">
                                    BRSR REPORTING PLATFORM
                                </p>

                                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">

                                    Ready to begin your

                                    <br className="hidden sm:block" />

                                    BRSR reporting journey?

                                </h2>

                                <p className="mt-3 max-w-xl text-sm leading-6 text-[#A9BFCC]">

                                    Create and manage your organization's reporting information
                                    through one centralized workspace.

                                </p>

                            </div>


                            <button
                                type="button"
                                onClick={handleGetStarted}
                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#35A6D8] px-6 py-3.5 text-sm font-bold text-[#061C2B] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#55B7E3] hover:shadow-[0_8px_25px_rgba(53,166,216,0.22)]"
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