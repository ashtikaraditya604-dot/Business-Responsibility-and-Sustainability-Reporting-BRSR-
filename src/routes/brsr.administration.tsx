import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/context/AuthContext";

export const Route = createFileRoute("/brsr/administration")({
  component: AdministrationPage,
});

function AdministrationPage() {
  const { tenantId, tenantName, isAppAdmin } = useAuth();

  if (!isAppAdmin) {
    return (
      <div className="p-8">
        <h1 className="text-xl font-semibold">
          Access Denied
        </h1>
        <p className="mt-2 text-muted-foreground">
          You do not have permission to access Administration.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">
          Administration
        </h1>

        <p className="mt-2 text-muted-foreground">
          Manage users for your organization.
        </p>
      </div>

      <div className="rounded-lg border bg-card p-6">
        <h2 className="text-lg font-semibold">
          User Management
        </h2>

        <div className="mt-4 space-y-2 text-sm">
          <p>
            <span className="font-medium">Tenant:</span>{" "}
            {tenantName || "Current Organization"}
          </p>

          <p>
            <span className="font-medium">Tenant ID:</span>{" "}
            {tenantId || "Not available"}
          </p>
        </div>

        <div className="mt-6">
          <button
            type="button"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            + Add User
          </button>
        </div>
      </div>
    </div>
  );
}