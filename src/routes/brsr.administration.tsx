import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  addTenantUser,
  deleteTenantUser,
  getTenantUsers,
  updateTenantUser,
  type TenantUser,
  type TenantUserRole,
} from "@/lib/brsrFirestore";

export const Route = createFileRoute(
  "/brsr/administration",
)({
  component: AdministrationPage,
});

function AdministrationPage() {
  const {
    tenantId,
    tenantName,
    isAppAdmin,
  } = useAuth();

  const [users, setUsers] =
    useState<TenantUser[]>([]);

  const [loadingUsers, setLoadingUsers] =
    useState(true);

  const [showAddUser, setShowAddUser] =
    useState(false);

  const [addingUser, setAddingUser] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [name, setName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [role, setRole] =
    useState<TenantUserRole>("AppUser");

  const [editingUser, setEditingUser] =
    useState<TenantUser | null>(null);

  const [updatingUser, setUpdatingUser] =
    useState(false);

  const [deletingUserId, setDeletingUserId] =
    useState<string | null>(null);

  useEffect(() => {
    if (!tenantId || !isAppAdmin) {
      setLoadingUsers(false);
      return;
    }

    const loadUsers = async () => {
      try {
        setLoadingUsers(true);
        setError(null);

        const tenantUsers =
          await getTenantUsers(tenantId);

        setUsers(tenantUsers);
      } catch (error) {
        console.error(
          "Failed to load tenant users:",
          error,
        );

        setError(
          "Failed to load users.",
        );
      } finally {
        setLoadingUsers(false);
      }
    };

    void loadUsers();
  }, [tenantId, isAppAdmin]);

  const handleAddUser = async () => {
    if (!tenantId) {
      setError(
        "No tenant is currently selected.",
      );
      return;
    }

    const trimmedName = name.trim();
    const trimmedEmail =
      email.trim().toLowerCase();

    if (!trimmedName) {
      setError(
        "Please enter the user's name.",
      );
      return;
    }

    if (!trimmedEmail) {
      setError(
        "Please enter the user's email.",
      );
      return;
    }

    try {
      setAddingUser(true);
      setError(null);

      const newUser =
        await addTenantUser(
          tenantId,
          {
            name: trimmedName,
            email: trimmedEmail,
            role,
          },
        );

      setUsers((current) => [
        ...current,
        newUser,
      ]);

      setName("");
      setEmail("");
      setRole("AppUser");
      setShowAddUser(false);
    } catch (error) {
      console.error(
        "Failed to add tenant user:",
        error,
      );

      setError(
        "Failed to add user. Please try again.",
      );
    } finally {
      setAddingUser(false);
    }
  };

  const handleEditUser = async () => {
    if (!tenantId || !editingUser) {
      return;
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      setError("Please enter the user's name.");
      return;
    }

    if (!trimmedEmail) {
      setError("Please enter the user's email.");
      return;
    }

    try {
      setUpdatingUser(true);
      setError(null);

      await updateTenantUser(
        tenantId,
        editingUser.id,
        {
          name: trimmedName,
          email: trimmedEmail,
          role,
        },
      );

      setUsers((current) =>
        current.map((user) =>
          user.id === editingUser.id
            ? {
              ...user,
              name: trimmedName,
              email: trimmedEmail,
              role,
            }
            : user,
        ),
      );

      setEditingUser(null);
      setName("");
      setEmail("");
      setRole("AppUser");
    } catch (error) {
      console.error(
        "Failed to update tenant user:",
        error,
      );

      setError(
        "Failed to update user. Please try again.",
      );
    } finally {
      setUpdatingUser(false);
    }
  };

  const handleDeleteUser = async (
    user: TenantUser,
  ) => {
    if (!tenantId) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to remove ${user.name}?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingUserId(user.id);
      setError(null);

      await deleteTenantUser(
        tenantId,
        user.id,
      );

      setUsers((current) =>
        current.filter(
          (currentUser) =>
            currentUser.id !== user.id,
        ),
      );
    } catch (error) {
      console.error(
        "Failed to delete tenant user:",
        error,
      );

      setError(
        "Failed to remove user. Please try again.",
      );
    } finally {
      setDeletingUserId(null);
    }
  };

  if (!isAppAdmin) {
    return (
      <div className="p-8">
        <h1 className="text-xl font-semibold">
          Access Denied
        </h1>

        <p className="mt-2 text-muted-foreground">
          You do not have permission to access
          Administration.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white px-6 py-10">
      <div className="mx-auto max-w-6xl">

        <div className="mb-8">
          <h1 className="text-2xl font-semibold">
            Administration
          </h1>

          <p className="mt-2 text-muted-foreground">
            Manage users for your organization.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="rounded-lg border bg-card p-6">

          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">
                User Management
              </h2>

              <div className="mt-4 space-y-2 text-sm">
                <p>
                  <span className="font-medium">
                    Tenant:
                  </span>{" "}
                  {tenantName ||
                    "Current Organization"}
                </p>

                <p>
                  <span className="font-medium">
                    Tenant ID:
                  </span>{" "}
                  {tenantId ||
                    "Not available"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                setShowAddUser(
                  (current) => !current,
                )
              }
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              {showAddUser
                ? "Cancel"
                : "+ Add User"}
            </button>
          </div>

          {showAddUser && (
            <div className="mt-6 rounded-lg border bg-muted/30 p-5">

              <h3 className="text-base font-semibold">
                {editingUser ? "Edit User" : "Add User"}
              </h3>

              <div className="mt-4 grid gap-4 md:grid-cols-3">

                <div>
                  <label
                    htmlFor="user-name"
                    className="text-sm font-medium"
                  >
                    Name
                  </label>

                  <input
                    id="user-name"
                    type="text"
                    value={name}
                    onChange={(event) =>
                      setName(
                        event.target.value,
                      )
                    }
                    placeholder="Enter name"
                    className="mt-2 w-full rounded-md border bg-white px-3 py-2 text-sm outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="user-email"
                    className="text-sm font-medium"
                  >
                    Email
                  </label>

                  <input
                    id="user-email"
                    type="email"
                    value={email}
                    onChange={(event) =>
                      setEmail(
                        event.target.value,
                      )
                    }
                    placeholder="Enter email"
                    className="mt-2 w-full rounded-md border bg-white px-3 py-2 text-sm outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="user-role"
                    className="text-sm font-medium"
                  >
                    Role
                  </label>

                  <select
                    id="user-role"
                    value={role}
                    onChange={(event) =>
                      setRole(
                        event.target
                          .value as TenantUserRole,
                      )
                    }
                    className="mt-2 w-full rounded-md border bg-white px-3 py-2 text-sm outline-none"
                  >
                    <option value="AppAdmin">
                      App Admin
                    </option>

                    <option value="AppUser">
                      App User
                    </option>

                    <option value="Verifier">
                      Verifier
                    </option>
                  </select>
                </div>

              </div>

              <button
                type="button"
                onClick={
                  editingUser
                    ? handleEditUser
                    : handleAddUser
                }
                disabled={
                  addingUser ||
                  updatingUser
                }
                className="mt-5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                {editingUser
                  ? updatingUser
                    ? "Updating User..."
                    : "Update User"
                  : addingUser
                    ? "Adding User..."
                    : "Add User"}
              </button>

            </div>
          )}

          <div className="mt-8">

            <h3 className="text-base font-semibold">
              Tenant Users
            </h3>

            {loadingUsers ? (
              <div className="mt-4 rounded-lg border p-6 text-center text-sm text-muted-foreground">
                Loading users...
              </div>
            ) : users.length === 0 ? (
              <div className="mt-4 rounded-lg border p-6 text-center text-sm text-muted-foreground">
                No users have been added to this
                tenant yet.
              </div>
            ) : (
              <div className="mt-4 overflow-hidden rounded-lg border">

                <div className="grid grid-cols-5 border-b bg-muted/40 px-4 py-3 text-sm font-medium">
                  <span>Name</span>
                  <span>Email</span>
                  <span>Role</span>
                  <span>Status</span>
                  <span>Actions</span>
                </div>

                {users.map((user) => (
                  <div
                    key={user.id}
                    className="grid grid-cols-5 border-b px-4 py-4 text-sm last:border-b-0"
                  >
                    <span>
                      {user.name}
                    </span>

                    <span>
                      {user.email}
                    </span>

                    <span>
                      {user.role ===
                        "AppAdmin"
                        ? "App Admin"
                        : user.role ===
                          "AppUser"
                          ? "App User"
                          : "Verifier"}
                    </span>

                    <span className="capitalize">
                      {user.status}
                    </span>

                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingUser(user);
                          setName(user.name);
                          setEmail(user.email);
                          setRole(user.role);
                          setError(null);
                          setShowAddUser(true);
                        }}
                        className="text-sky-500 hover:text-sky-700"
                        title="Edit user"
                      >
                        ✎
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteUser(user)}
                        disabled={deletingUserId === user.id}
                        className="text-red-500 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        title="Delete user"
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                ))}

              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
}