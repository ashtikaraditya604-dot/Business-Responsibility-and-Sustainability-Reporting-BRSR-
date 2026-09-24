import {
  createFileRoute,
  useNavigate,
} from "@tanstack/react-router";

export const Route = createFileRoute("/brsr/pre-login")({
  component: BRSRPreLogin,
});

function BRSRPreLogin() {
  const navigate = useNavigate();

  const handleContinue = () => {
    navigate({
      to: "/brsr/login",
    });
  };

  return (
    <div className="min-h-screen bg-white px-4 py-16">
      <div className="mx-auto flex min-h-[80vh] max-w-5xl items-center justify-center">
        <div className="grid w-full gap-12 lg:grid-cols-2 lg:items-center">

          {/* Left */}
          <div>
            <div
              className="inline-flex items-center gap-2 rounded-full px-4 py-2"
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

            <h1 className="mt-6 text-5xl font-extrabold tracking-tight text-[#1A0F2E]">
              Business Responsibility
              <br />
              and Sustainability
              <br />
              Reporting
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#6B6480]">
              Create, manage and maintain your organization's
              BRSR reports in one centralized platform.
            </p>

            <button
              type="button"
              onClick={handleContinue}
              className="mt-8 rounded-xl px-6 py-3.5 font-semibold text-white transition-all hover:-translate-y-0.5"
              style={{
                background:
                  "linear-gradient(135deg, #A78BFA 0%, #7C3AED 100%)",
                boxShadow:
                  "0 8px 20px rgba(124,58,237,0.20)",
              }}
            >
              Get Started
            </button>
          </div>

          {/* Right */}
          <div
            className="rounded-3xl p-8"
            style={{
              border: "1px solid #ECE9F4",
              boxShadow:
                "0 20px 60px rgba(124,58,237,0.10)",
            }}
          >
            <div className="space-y-6">

              <div>
                <p className="text-sm font-semibold text-[#7C3AED]">
                  REPORT
                </p>

                <h2 className="mt-2 text-2xl font-bold text-[#1A0F2E]">
                  Manage your BRSR reports
                </h2>
              </div>

              <div className="space-y-4">

                <div className="rounded-2xl bg-[#FAF9FE] p-5">
                  <p className="font-semibold text-[#1A0F2E]">
                    Create Reports
                  </p>

                  <p className="mt-1 text-sm text-[#6B6480]">
                    Start a new BRSR reporting period.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FAF9FE] p-5">
                  <p className="font-semibold text-[#1A0F2E]">
                    Continue Existing Reports
                  </p>

                  <p className="mt-1 text-sm text-[#6B6480]">
                    Open previously created reports and
                    continue entering information.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FAF9FE] p-5">
                  <p className="font-semibold text-[#1A0F2E]">
                    Centralized Data
                  </p>

                  <p className="mt-1 text-sm text-[#6B6480]">
                    Your organization's reports and data
                    remain associated with its tenant.
                  </p>
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}