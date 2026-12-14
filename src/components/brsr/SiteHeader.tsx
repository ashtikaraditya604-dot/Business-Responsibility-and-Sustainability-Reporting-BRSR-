import { useEffect, useState } from "react";

import { Link, useNavigate, useRouterState } from "@tanstack/react-router";

import {
  Bookmark,
  Bot,
  Download,
  LogOut,
  Menu,
  Plus,
  Printer,
  Users,
  X,
} from "lucide-react";

import { ThemeToggle } from "./ThemeToggle";
import { useBookmarks } from "@/lib/bookmarks";
import { ReUrjaLogo } from "./ReUrjaLogo";
import { SearchDialog } from "./SearchDialog";
import { PRINCIPLES, report } from "@/data/report";
import { useAuth } from "@/context/AuthContext";

import { useBRSRData } from "@/context/BRSRDataContext";
import { exportBRSRPdf } from "@/utils/exportBRSRPdf";

import { generalDisclosureGroups } from "@/data/generalDisclosures";

import {
  governanceDisclosures,
} from "@/data/managementProcess";

import { allPrincipleContent } from "@/data/principles";

const navLinks = [
  { to: "/brsr/assurance", label: "Assurance" },
  { to: "/brsr/general-disclosures", label: "Section A" },
  { to: "/brsr/management-process", label: "Section B" },
];

const navBase =
  "whitespace-nowrap rounded-full px-2.5 py-2 text-[0.88rem] font-medium transition-colors hover:bg-surface-elevated hover:text-foreground xl:px-3 xl:text-[0.9rem]";

const navActive = "bg-surface-subtle text-foreground";

export function SiteHeader() {
  const navigate = useNavigate();
  const { data, identity } = useBRSRData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [principlesOpen, setPrinciplesOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const pathname = useRouterState({
    select: (s) => s.location.pathname,
  });

  const search = useRouterState({
    select: (s) => s.location.search,
  });

  const reportId =
    typeof search === "object" &&
      search !== null &&
      "reportId" in search
      ? String(search.reportId || "")
      : "";

  const activeReportId = reportId || identity?.reportId || "";
  const isReportOpen = Boolean(activeReportId);

  const { items: bookmarks } = useBookmarks();
  const { user, logout, isAppAdmin, isSuperAdmin } = useAuth();
  const [superAdminSidebarOpen, setSuperAdminSidebarOpen] =
    useState(false);

  useEffect(() => {
    setMobileOpen(false);
    setPrinciplesOpen(false);
  }, [pathname]);

  return (
    <header
      data-site-header
      className="band-dark no-print sticky top-0 z-50 border-b border-border shadow-[0_1px_0_rgba(255,255,255,0.04)]"
    >
      {isSuperAdmin ? (
        <>
          {superAdminSidebarOpen ? (
            <div
              className="fixed inset-0 z-40 bg-black/30"
              onClick={() => setSuperAdminSidebarOpen(false)}
              aria-hidden="true"
            />
          ) : null}

          <aside
            className={`fixed left-0 top-0 z-50 flex h-screen w-72 flex-col border-r border-border bg-surface shadow-2xl transition-transform duration-200 ${superAdminSidebarOpen
              ? "translate-x-0"
              : "-translate-x-full"
              }`}
          >
            <div className="flex h-[73px] items-center border-b border-border px-5">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-primary">
                  BRSR Platform
                </p>

                <h2 className="mt-1 text-lg font-bold text-foreground">
                  SuperAdmin
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSuperAdminSidebarOpen(false)
                }
                aria-label="Close SuperAdmin navigation"
                className="ml-auto grid size-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-elevated hover:text-foreground"
              >
                <X className="size-5" />
              </button>
            </div>

            <nav className="flex-1 p-4">
              <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Administration
              </p>

              <Link
                to="/brsr/tenant-management"
                onClick={() =>
                  setSuperAdminSidebarOpen(false)
                }
                className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${pathname === "/brsr/tenant-management"
                  ? "bg-primary/10 text-primary"
                  : "text-foreground hover:bg-surface-elevated"
                  }`}
              >
                <Users className="size-5" />
                <span>Tenant Management</span>
              </Link>

              <Link
                to="/brsr/tenant-purge"
                onClick={() =>
                  setSuperAdminSidebarOpen(false)
                }
                className={`mt-1 flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${pathname === "/brsr/tenant-purge"
                  ? "bg-primary/10 text-primary"
                  : "text-foreground hover:bg-surface-elevated"
                  }`}
              >
                <span className="grid size-5 place-items-center text-base">
                  🗑
                </span>

                <span>Tenant Purge</span>
              </Link>


              <Link
                to="/brsr/chatbot-admin"
                onClick={() => setSuperAdminSidebarOpen(false)}
                className={`mt-1 flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${pathname === "/brsr/chatbot-admin"
                    ? "bg-primary/10 text-primary"
                    : "text-foreground hover:bg-surface-elevated"
                  }`}
              >
                <Bot className="size-5" />
                <span>Chatbot Management</span>
              </Link>

            </nav>
          </aside>
        </>
      ) : null}
      <div className="mx-auto flex w-full min-w-0 items-center gap-3 px-4 py-3.5 sm:px-6 lg:px-7">
        {/* SuperAdmin sidebar toggle */}
        {isSuperAdmin ? (
          <button
            type="button"
            onClick={() =>
              setSuperAdminSidebarOpen((value) => !value)
            }
            aria-label={
              superAdminSidebarOpen
                ? "Close SuperAdmin navigation"
                : "Open SuperAdmin navigation"
            }
            className="grid size-10 shrink-0 place-items-center rounded-lg text-foreground transition-colors hover:bg-surface-elevated"
          >
            {superAdminSidebarOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </button>
        ) : null}

        {/* Logo + BRSR - always visible */}
        <Link
          to="/brsr"
          search={(prev) => ({
            reportId: prev.reportId,
          })}
          className="flex shrink-0 items-center gap-3 text-foreground"
        >
          <ReUrjaLogo size={34} />

          <span className="hidden border-l border-border pl-3.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:block">
            BRSR
          </span>
        </Link>

        <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-1">
          {/* Full report navigation - only when a report is open */}
          {isReportOpen ? (
            <>
              <nav
                aria-label="Primary"
                className="hidden min-w-0 flex-1 items-center justify-end gap-0.5 overflow-visible lg:flex xl:gap-1"
              >
                <Link
                  to="/brsr/create-report"
                  className={navBase}
                  activeProps={{ className: navActive }}
                  inactiveProps={{ className: "text-muted-foreground" }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Plus className="size-4" />
                    Reports
                  </span>
                </Link>

                <Link
                  to="/brsr"
                  search={(prev) => ({
                    reportId: prev.reportId,
                  })}
                  activeOptions={{ exact: true }}
                  activeProps={{ className: navActive }}
                  inactiveProps={{ className: "text-muted-foreground" }}
                  className={navBase}
                >
                  Overview
                </Link>

                <Link
                  to="/brsr/assurance"
                  search={(prev) => ({
                    reportId: prev.reportId,
                  })}
                  activeProps={{ className: navActive }}
                  inactiveProps={{ className: "text-muted-foreground" }}
                  className={navBase}
                >
                  Assurance
                </Link>

                <Link
                  to="/brsr/general-disclosures"
                  search={(prev) => ({
                    reportId: prev.reportId,
                  })}
                  activeProps={{ className: navActive }}
                  inactiveProps={{ className: "text-muted-foreground" }}
                  className={navBase}
                >
                  Section A
                </Link>

                <Link
                  to="/brsr/management-process"
                  search={(prev) => ({
                    reportId: prev.reportId,
                  })}
                  activeProps={{ className: navActive }}
                  inactiveProps={{ className: "text-muted-foreground" }}
                  className={navBase}
                >
                  Section B
                </Link>

                <div
                  className="relative"
                  onMouseEnter={() => setPrinciplesOpen(true)}
                  onMouseLeave={() => setPrinciplesOpen(false)}
                >
                  <button
                    type="button"
                    aria-expanded={principlesOpen}
                    onClick={() =>
                      setPrinciplesOpen((value) => !value)
                    }
                    className={`${navBase} ${pathname.startsWith("/brsr/principle")
                      ? navActive
                      : "text-muted-foreground"
                      }`}
                  >
                    Section C: Principles
                  </button>

                  {principlesOpen ? (
                    <div className="absolute right-0 top-full z-50 w-[36rem] pt-3">
                      <div className="grid grid-cols-2 gap-1 rounded-xl border border-border-strong bg-surface p-2 shadow-2xl">
                        {PRINCIPLES.map((p) => (
                          <Link
                            key={p.number}
                            to="/brsr/principle/$id"
                            params={{ id: String(p.number) }}
                            search={(prev) => ({
                              reportId: prev.reportId,
                            })}
                            className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5 rounded-lg p-2.5 transition-colors hover:bg-surface-elevated"
                          >
                            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border border-border bg-surface-elevated text-[0.72rem] font-semibold text-muted-foreground">
                              {p.number}
                            </span>

                            <span className="min-w-0">
                              <span className="block truncate text-sm font-medium text-foreground">
                                {p.title}
                              </span>

                              <span className="block truncate text-xs text-muted-foreground">
                                {p.shortSummary}
                              </span>
                            </span>
                          </Link>
                        ))}
                      </div>

                      <Link
                        to="/brsr/executive-summary"
                        search={(prev) => ({
                          reportId: prev.reportId,
                        })}
                        className="rounded-lg px-3 py-3 text-[0.95rem] font-medium text-foreground hover:bg-surface-elevated"
                      >
                        Summary
                      </Link>
                    </div>
                  ) : null}
                </div>

                <Link
                  to="/brsr/executive-summary"
                  search={(prev) => ({
                    reportId: prev.reportId,
                  })}
                  activeOptions={{ exact: true }}
                  activeProps={{ className: navActive }}
                  inactiveProps={{ className: "text-muted-foreground" }}
                  className={navBase}
                >
                  Summary
                </Link>
              </nav>

              {/* Search */}
              <div className="w-auto shrink-0">
                <SearchDialog />
              </div>

              {/* Saved */}
              <Link
                to="/brsr/bookmarks"
                search={(prev) => ({
                  reportId: prev.reportId,
                })}
                aria-label={`Saved disclosures (${bookmarks.length})`}
                className="relative hidden h-9 items-center gap-1.5 rounded-full border border-border px-2.5 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-foreground md:inline-flex"
              >
                <Bookmark
                  aria-hidden="true"
                  className="size-4"
                />

                Saved

                {bookmarks.length > 0 ? (
                  <span className="grid min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[0.7rem] font-semibold tabular-nums text-primary-foreground">
                    {bookmarks.length}
                  </span>
                ) : null}
              </Link>

              {/* Theme */}
              <div className="shrink-0">
                <ThemeToggle />
              </div>

              {/* Download */}
              <div className="shrink-0">
                <Link
                  to="/brsr/downloads"
                  search={(prev) => ({
                    reportId: prev.reportId,
                  })}
                  aria-label="Downloads and data exports"
                  className="hidden h-9 items-center gap-1.5 rounded-full border border-border px-2.5 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-foreground md:inline-flex"
                >
                  <Download
                    aria-hidden="true"
                    className="size-4"
                  />
                  Download
                </Link>
              </div>

              {/* Print */}
              {/* Print */}
              <button
                type="button"
                onClick={() => {
                  const disclosures = [
                    ...generalDisclosureGroups.flatMap(
                      (group) => group.disclosures,
                    ),

                    ...governanceDisclosures,

                    ...allPrincipleContent.flatMap(
                      (principle) => [
                        ...principle.essential,
                        ...principle.leadership,
                      ],
                    ),
                  ];

                  if (!identity) {
                    console.error("No active BRSR report selected.");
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
                    reportingPeriod: report.reportingYearLabel,
                  });
                }}
                aria-label="Download complete BRSR report as PDF"
                className="hidden h-9 items-center gap-1.5 rounded-full border border-border px-2.5 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-foreground md:inline-flex"
              >
                <Printer
                  aria-hidden="true"
                  className="size-4"
                />
                Print
              </button>

              {/* Mobile menu button */}
              <button
                type="button"
                onClick={() =>
                  setMobileOpen((value) => !value)
                }
                aria-expanded={mobileOpen}
                aria-label={
                  mobileOpen ? "Close menu" : "Open menu"
                }
                className="grid size-11 place-items-center rounded-lg border border-border text-foreground lg:hidden"
              >
                {mobileOpen ? (
                  <X
                    aria-hidden="true"
                    className="size-5"
                  />
                ) : (
                  <Menu
                    aria-hidden="true"
                    className="size-5"
                  />
                )}
              </button>
            </>
          ) : null}

          {/* User icon - always visible when logged in */}
          {user ? (
            <div className="relative hidden shrink-0 md:block">
              <button
                type="button"
                onClick={() =>
                  setUserMenuOpen((value) => !value)
                }
                aria-label="User menu"
                aria-expanded={userMenuOpen}
                className="grid size-9 place-items-center rounded-full border border-slate-400 bg-slate-800 text-sm font-semibold text-white transition-colors hover:border-white"
              >
                {user.email?.charAt(0).toUpperCase() || "U"}
              </button>

              {userMenuOpen ? (
                <div className="absolute right-0 top-full z-50 pt-2">
                  <div className="w-48 rounded-lg border border-border bg-surface p-2 shadow-xl">
                    {isAppAdmin ? (
                      <Link
                        to="/brsr/administration"
                        onClick={() =>
                          setUserMenuOpen(false)
                        }
                        className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-foreground hover:bg-surface-elevated"
                      >
                        <Users
                          aria-hidden="true"
                          className="size-4"
                        />
                        User Management
                      </Link>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        void logout();
                      }}
                      className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-foreground hover:bg-surface-elevated"
                    >
                      <LogOut
                        aria-hidden="true"
                        className="size-4"
                      />
                      Logout
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {/* Mobile report navigation */}
      {isReportOpen && mobileOpen ? (
        <nav
          aria-label="Mobile"
          data-site-nav
          className="border-t border-border bg-surface px-4 py-3 lg:hidden"
        >
          <div className="grid gap-1">
            <Link
              to="/brsr"
              search={(prev) => ({
                reportId: prev.reportId,
              })}
              className="rounded-lg px-3 py-3 text-[0.95rem] font-medium text-foreground hover:bg-surface-elevated"
            >
              Overview
            </Link>

            <Link
              to="/brsr/assurance"
              search={(prev) => ({
                reportId: prev.reportId,
              })}
              className="rounded-lg px-3 py-3 text-[0.95rem] font-medium text-foreground hover:bg-surface-elevated"
            >
              Assurance
            </Link>

            <Link
              to="/brsr/general-disclosures"
              search={(prev) => ({
                reportId: prev.reportId,
              })}
              className="rounded-lg px-3 py-3 text-[0.95rem] font-medium text-foreground hover:bg-surface-elevated"
            >
              Section A
            </Link>

            <Link
              to="/brsr/management-process"
              search={(prev) => ({
                reportId: prev.reportId,
              })}
              className="rounded-lg px-3 py-3 text-[0.95rem] font-medium text-foreground hover:bg-surface-elevated"
            >
              Section B
            </Link>

            <Link
              to="/brsr/downloads"
              search={(prev) => ({
                reportId: prev.reportId,
              })}
              className="rounded-lg px-3 py-3 text-[0.95rem] font-medium text-foreground hover:bg-surface-elevated"
            >
              Downloads
            </Link>

            <Link
              to="/brsr/methodology"
              search={(prev) => ({
                reportId: prev.reportId,
              })}
              className="rounded-lg px-3 py-3 text-[0.95rem] font-medium text-foreground hover:bg-surface-elevated"
            >
              Methodology
            </Link>

            <Link
              to="/brsr/glossary"
              search={(prev) => ({
                reportId: prev.reportId,
              })}
              className="rounded-lg px-3 py-3 text-[0.95rem] font-medium text-foreground hover:bg-surface-elevated"
            >
              Glossary
            </Link>

            <Link
              to="/brsr/bookmarks"
              search={(prev) => ({
                reportId: prev.reportId,
              })}
              className="rounded-lg px-3 py-3 text-[0.95rem] font-medium text-foreground hover:bg-surface-elevated"
            >
              Saved disclosures
              {bookmarks.length
                ? ` (${bookmarks.length})`
                : ""}
            </Link>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                void logout();
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-[0.95rem] font-medium text-foreground hover:bg-surface-elevated"
            >
              <LogOut
                aria-hidden="true"
                className="size-4"
              />
              Logout
            </button>
          </div>

          <p className="mt-3 px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Section C: Principles
          </p>

          <div className="mt-1 grid gap-1">
            {PRINCIPLES.map((p) => (
              <Link
                key={p.number}
                to="/brsr/principle/$id"
                params={{ id: String(p.number) }}
                search={(prev) => ({
                  reportId: prev.reportId,
                })}
                className="grid min-h-11 grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-surface-elevated"
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-md border border-border text-[0.72rem] font-semibold text-muted-foreground">
                  {p.number}
                </span>

                <span className="truncate text-sm text-foreground">
                  {p.title}
                </span>
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
