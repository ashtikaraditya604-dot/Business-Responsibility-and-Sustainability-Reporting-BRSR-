import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Mail,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";

import {
  addTenantUser,
  deleteTenantUser,
  getTenantUsers,
  updateTenantUser,
  type TenantUser,
  type TenantUserRole,
} from "@/lib/brsrFirestore";

export const Route = createFileRoute("/brsr/administration")({
  component: AdministrationPage,
});

function AdministrationPage() {
  const {
    tenantId,
    tenantName,
    isAppAdmin,
  } = useAuth();

  const [users, setUsers] = useState<TenantUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  const [showAddUser, setShowAddUser] = useState(false);
  const [addingUser, setAddingUser] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<TenantUserRole>("AppUser");

  const [editingUser, setEditingUser] =
    useState<TenantUser | null>(null);

  const [updatingUser, setUpdatingUser] = useState(false);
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

        const tenantUsers = await getTenantUsers(tenantId);

        setUsers(tenantUsers);
      } catch (error) {
        console.error("Failed to load tenant users:", error);
        setError("Failed to load users.");
      } finally {
        setLoadingUsers(false);
      }
    };

    void loadUsers();
  }, [tenantId, isAppAdmin]);

  const resetForm = () => {
    setName("");
    setEmail("");
    setRole("AppUser");
    setEditingUser(null);
    setError(null);
  };

  const handleOpenAddUser = () => {
    resetForm();
    setShowAddUser(true);
  };

  const handleCloseForm = () => {
    resetForm();
    setShowAddUser(false);
  };

  const handleAddUser = async () => {
    if (!tenantId) {
      setError("No tenant is currently selected.");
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
      setAddingUser(true);
      setError(null);

      const newUser = await addTenantUser(tenantId, {
        name: trimmedName,
        email: trimmedEmail,
        role,
      });

      setUsers((current) => [...current, newUser]);

      resetForm();
      setShowAddUser(false);
    } catch (error) {
      console.error("Failed to add tenant user:", error);
      setError("Failed to add user. Please try again.");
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

      resetForm();
      setShowAddUser(false);
    } catch (error) {
      console.error("Failed to update tenant user:", error);
      setError("Failed to update user. Please try again.");
    } finally {
      setUpdatingUser(false);
    }
  };

  const handleDeleteUser = async (user: TenantUser) => {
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

      await deleteTenantUser(tenantId, user.id);

      setUsers((current) =>
        current.filter(
          (currentUser) => currentUser.id !== user.id,
        ),
      );
    } catch (error) {
      console.error("Failed to delete tenant user:", error);
      setError("Failed to remove user. Please try again.");
    } finally {
      setDeletingUserId(null);
    }
  };

  const startEditingUser = (user: TenantUser) => {
    setEditingUser(user);
    setName(user.name);
    setEmail(user.email);
    setRole(user.role);
    setError(null);
    setShowAddUser(true);
  };

  const getRoleLabel = (userRole: TenantUserRole) => {
    if (userRole === "AppAdmin") {
      return "App Admin";
    }

    if (userRole === "AppUser") {
      return "App User";
    }

    return "Verifier";
  };

  if (!isAppAdmin) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] px-5 py-12 text-[#0B1F2A] sm:px-6">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-2xl border border-[#D8E4EA] bg-white p-8 shadow-[0_12px_35px_rgba(11,31,42,0.05)]">
            <div className="flex size-11 items-center justify-center rounded-xl bg-[#EDF6FA]">
              <ShieldCheck className="size-5 text-[#438BAF]" />
            </div>

            <h1 className="mt-5 text-2xl font-bold">
              Access Denied
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#718593]">
              You do not have permission to access
              Administration.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0B1F2A]">
      {/* Top accent */}
      <div className="h-1 bg-[#5BA9D6]" />

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-6 lg:px-8 lg:py-12">

        {/* =====================================================
            PAGE HEADER
        ===================================================== */}

        <section className="text-center">

          <div className="inline-flex items-center gap-2 rounded-full border border-[#D5E3EB] bg-white px-4 py-2 shadow-sm">
            <span className="size-2 rounded-full bg-[#5BA9D6]" />

            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#35779D]">
              ORGANIZATION ADMINISTRATION
            </span>
          </div>

          <h1 className="mx-auto mt-5 max-w-2xl text-4xl font-extrabold tracking-tight text-[#0B1F2A] sm:text-5xl">
            Manage your{" "}
            <span className="text-[#4B9BC5]">
              organization users.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-[#718593] sm:text-base">
            Add, update and manage the people who have access
            to your organization's BRSR workspace.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF6FA] px-3 py-1.5 text-[11px] font-medium text-[#397A9D]">
              <Users className="size-3.5" />
              User management
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF6FA] px-3 py-1.5 text-[11px] font-medium text-[#397A9D]">
              <ShieldCheck className="size-3.5" />
              Controlled access
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF6FA] px-3 py-1.5 text-[11px] font-medium text-[#397A9D]">
              <CheckCircle2 className="size-3.5" />
              Organization workspace
            </span>

          </div>
        </section>

        {/* =====================================================
            ORGANIZATION SUMMARY
        ===================================================== */}

        <section className="mt-9">

          <div className="rounded-2xl border border-[#C9DDE8] bg-white p-6 shadow-[0_12px_35px_rgba(11,31,42,0.05)] sm:p-7">

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

              <div className="flex items-start gap-4">

                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#E4F2F7]">
                  <Users className="size-5 text-[#438BAF]" />
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#438BAF]">
                    ORGANIZATION WORKSPACE
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-[#0B1F2A]">
                    {tenantName || "Current Organization"}
                  </h2>

                  <p className="mt-1 text-sm text-[#718593]">
                    Manage users and access for this BRSR workspace.
                  </p>
                </div>

              </div>

              <div className="rounded-xl border border-[#D8E5EB] bg-[#F4F9FB] px-4 py-3 sm:min-w-[250px]">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#78909C]">
                  TENANT ID
                </p>

                <p className="mt-1 truncate text-xs font-medium text-[#304755]">
                  {tenantId || "Not available"}
                </p>
              </div>

            </div>

          </div>

        </section>

        {/* =====================================================
            USER MANAGEMENT
        ===================================================== */}

        <section className="mt-7">

          <div className="overflow-hidden rounded-2xl border border-[#C9DDE8] bg-white shadow-[0_12px_35px_rgba(11,31,42,0.05)]">

            {/* Header */}

            <div className="border-b border-[#E4EDF2] bg-[#F4F9FB] px-6 py-5 sm:px-7">

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div className="flex items-center gap-3">

                  <div className="flex size-10 items-center justify-center rounded-lg bg-[#E4F2F7]">
                    <ClipboardList className="size-4 text-[#438BAF]" />
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-[#0B1F2A]">
                      User Management
                    </h2>

                    <p className="mt-0.5 text-xs text-[#718593]">
                      Add and manage users in your organization.
                    </p>
                  </div>

                </div>

                <button
                  type="button"
                  onClick={
                    showAddUser
                      ? handleCloseForm
                      : handleOpenAddUser
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B2537] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#12364D] hover:shadow-md"
                >
                  {showAddUser ? (
                    "Cancel"
                  ) : (
                    <>
                      <Plus className="size-4" />
                      Add User
                    </>
                  )}
                </button>

              </div>

            </div>

            {/* Error */}

            {error && (
              <div className="border-b border-[#F0D7D7] bg-[#FFF8F8] px-6 py-3 text-sm text-[#B05252] sm:px-7">
                {error}
              </div>
            )}

            {/* Add / Edit Form */}

            {showAddUser && (
              <div className="border-b border-[#E4EDF2] bg-white px-6 py-6 sm:px-7">

                <div className="rounded-xl border border-[#D8E5EB] bg-[#F8FBFC] p-5">

                  <div className="flex items-start gap-3">

                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#E4F2F7]">
                      {editingUser ? (
                        <Pencil className="size-4 text-[#438BAF]" />
                      ) : (
                        <UserPlus className="size-4 text-[#438BAF]" />
                      )}
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-[#0B1F2A]">
                        {editingUser
                          ? "Edit user"
                          : "Add a new user"}
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-[#718593]">
                        {editingUser
                          ? "Update the user's details and access role."
                          : "Add a member to your organization workspace."}
                      </p>
                    </div>

                  </div>

                  <div className="mt-5 grid gap-4 md:grid-cols-3">

                    {/* Name */}

                    <div>
                      <label
                        htmlFor="user-name"
                        className="text-xs font-semibold text-[#304755]"
                      >
                        Full Name
                      </label>

                      <input
                        id="user-name"
                        type="text"
                        value={name}
                        onChange={(event) =>
                          setName(event.target.value)
                        }
                        placeholder="Enter full name"
                        className="mt-2 h-11 w-full rounded-lg border border-[#C9DAE3] bg-white px-3.5 text-sm text-[#0B1F2A] outline-none transition placeholder:text-[#9AA9B2] focus:border-[#5BA9D6] focus:ring-2 focus:ring-[#5BA9D6]/15"
                      />
                    </div>

                    {/* Email */}

                    <div>
                      <label
                        htmlFor="user-email"
                        className="text-xs font-semibold text-[#304755]"
                      >
                        Email Address
                      </label>

                      <div className="relative mt-2">
                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#78909C]" />

                        <input
                          id="user-email"
                          type="email"
                          value={email}
                          onChange={(event) =>
                            setEmail(event.target.value)
                          }
                          placeholder="Enter email address"
                          className="h-11 w-full rounded-lg border border-[#C9DAE3] bg-white pl-10 pr-3.5 text-sm text-[#0B1F2A] outline-none transition placeholder:text-[#9AA9B2] focus:border-[#5BA9D6] focus:ring-2 focus:ring-[#5BA9D6]/15"
                        />
                      </div>
                    </div>

                    {/* Role */}

                    <div>
                      <label
                        htmlFor="user-role"
                        className="text-xs font-semibold text-[#304755]"
                      >
                        Access Role
                      </label>

                      <select
                        id="user-role"
                        value={role}
                        onChange={(event) =>
                          setRole(
                            event.target.value as TenantUserRole,
                          )
                        }
                        className="mt-2 h-11 w-full rounded-lg border border-[#C9DAE3] bg-white px-3.5 text-sm text-[#0B1F2A] outline-none transition focus:border-[#5BA9D6] focus:ring-2 focus:ring-[#5BA9D6]/15"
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

                  <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">

                    <button
                      type="button"
                      onClick={handleCloseForm}
                      className="rounded-lg border border-[#C9DAE3] bg-white px-5 py-2.5 text-sm font-semibold text-[#45606E] transition-colors hover:bg-[#F4F9FB]"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={
                        editingUser
                          ? handleEditUser
                          : handleAddUser
                      }
                      disabled={
                        addingUser || updatingUser
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B2537] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#12364D] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {editingUser
                        ? updatingUser
                          ? "Updating User..."
                          : "Update User"
                        : addingUser
                          ? "Adding User..."
                          : "Add User"}

                      {!addingUser &&
                        !updatingUser && (
                          <ArrowRight className="size-3.5" />
                        )}
                    </button>

                  </div>

                </div>

              </div>
            )}

            {/* Users */}

            <div className="px-6 py-6 sm:px-7">

              <div className="flex items-end justify-between gap-4">

                <div>
                  <h3 className="text-base font-bold text-[#0B1F2A]">
                    Tenant Users
                  </h3>

                  <p className="mt-1 text-xs text-[#7A8C98]">
                    People currently associated with this organization.
                  </p>
                </div>

                {!loadingUsers && users.length > 0 && (
                  <span className="shrink-0 rounded-full bg-[#EDF6FA] px-3 py-1 text-[11px] font-semibold text-[#397A9D]">
                    {users.length}{" "}
                    {users.length === 1
                      ? "user"
                      : "users"}
                  </span>
                )}

              </div>

              {/* Loading */}

              {loadingUsers ? (
                <div className="mt-5 rounded-xl border border-[#D8E4EA] bg-[#F8FBFC] px-6 py-10 text-center">

                  <div className="mx-auto flex size-11 items-center justify-center rounded-xl bg-[#EDF6FA]">
                    <Users className="size-5 animate-pulse text-[#4B9BC5]" />
                  </div>

                  <p className="mt-3 text-sm font-medium text-[#304755]">
                    Loading users...
                  </p>

                  <p className="mt-1 text-xs text-[#8495A0]">
                    Retrieving your organization users.
                  </p>

                </div>
              ) : users.length === 0 ? (

                <div className="mt-5 rounded-xl border border-dashed border-[#C9DDE8] bg-[#F8FBFC] px-6 py-12 text-center">

                  <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-[#EDF6FA]">
                    <UserPlus className="size-5 text-[#4B9BC5]" />
                  </div>

                  <h4 className="mt-4 text-sm font-bold text-[#0B1F2A]">
                    No users yet
                  </h4>

                  <p className="mx-auto mt-1.5 max-w-sm text-xs leading-5 text-[#7A8C98]">
                    Add users to give members of your organization
                    access to the BRSR workspace.
                  </p>

                  <button
                    type="button"
                    onClick={handleOpenAddUser}
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0B2537] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#12364D]"
                  >
                    <Plus className="size-3.5" />
                    Add First User
                  </button>

                </div>
              ) : (

                <div className="mt-5 overflow-hidden rounded-xl border border-[#D8E4EA]">

                  {/* Desktop table header */}

                  <div className="hidden grid-cols-[1.2fr_1.6fr_1fr_0.8fr_0.7fr] border-b border-[#D8E4EA] bg-[#F4F9FB] px-5 py-3.5 text-[11px] font-bold uppercase tracking-wide text-[#607986] md:grid">

                    <span>Name</span>
                    <span>Email</span>
                    <span>Role</span>
                    <span>Status</span>
                    <span className="text-right">
                      Actions
                    </span>

                  </div>

                  {users.map((user) => (

                    <div
                      key={user.id}
                      className="border-b border-[#E7EEF2] px-5 py-5 last:border-b-0 hover:bg-[#FAFCFD]"
                    >

                      {/* Desktop */}

                      <div className="hidden grid-cols-[1.2fr_1.6fr_1fr_0.8fr_0.7fr] items-center gap-4 md:grid">

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#0B1F2A]">
                            {user.name}
                          </p>
                        </div>

                        <div className="flex min-w-0 items-center gap-2">
                          <Mail className="size-3.5 shrink-0 text-[#78909C]" />

                          <p className="truncate text-sm text-[#526A77]">
                            {user.email}
                          </p>
                        </div>

                        <div>
                          <span className="inline-flex rounded-full bg-[#EDF6FA] px-2.5 py-1 text-[11px] font-semibold text-[#397A9D]">
                            {getRoleLabel(user.role)}
                          </span>
                        </div>

                        <div>
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#43815C]">
                            <span className="size-1.5 rounded-full bg-[#5DAD78]" />
                            <span className="capitalize">
                              {user.status}
                            </span>
                          </span>
                        </div>

                        <div className="flex justify-end gap-2">

                          <button
                            type="button"
                            onClick={() =>
                              startEditingUser(user)
                            }
                            className="flex size-8 items-center justify-center rounded-lg border border-[#D8E5EB] text-[#438BAF] transition-colors hover:bg-[#EDF6FA]"
                            title="Edit user"
                          >
                            <Pencil className="size-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteUser(user)
                            }
                            disabled={
                              deletingUserId === user.id
                            }
                            className="flex size-8 items-center justify-center rounded-lg border border-[#E8D1D1] text-[#B05252] transition-colors hover:bg-[#FFF7F7] disabled:cursor-not-allowed disabled:opacity-50"
                            title="Delete user"
                          >
                            <Trash2 className="size-3.5" />
                          </button>

                        </div>

                      </div>

                      {/* Mobile */}

                      <div className="md:hidden">

                        <div className="flex items-start justify-between gap-4">

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#0B1F2A]">
                              {user.name}
                            </p>

                            <div className="mt-1 flex items-center gap-2">
                              <Mail className="size-3.5 shrink-0 text-[#78909C]" />

                              <p className="truncate text-xs text-[#607986]">
                                {user.email}
                              </p>
                            </div>
                          </div>

                          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#43815C]">
                            <span className="size-1.5 rounded-full bg-[#5DAD78]" />
                            <span className="capitalize">
                              {user.status}
                            </span>
                          </span>

                        </div>

                        <div className="mt-4 flex items-center justify-between gap-3">

                          <span className="inline-flex rounded-full bg-[#EDF6FA] px-2.5 py-1 text-[11px] font-semibold text-[#397A9D]">
                            {getRoleLabel(user.role)}
                          </span>

                          <div className="flex gap-2">

                            <button
                              type="button"
                              onClick={() =>
                                startEditingUser(user)
                              }
                              className="flex size-8 items-center justify-center rounded-lg border border-[#D8E5EB] text-[#438BAF]"
                              title="Edit user"
                            >
                              <Pencil className="size-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteUser(user)
                              }
                              disabled={
                                deletingUserId === user.id
                              }
                              className="flex size-8 items-center justify-center rounded-lg border border-[#E8D1D1] text-[#B05252] disabled:opacity-50"
                              title="Delete user"
                            >
                              <Trash2 className="size-3.5" />
                            </button>

                          </div>

                        </div>

                      </div>

                    </div>

                  ))}

                </div>

              )}

            </div>

          </div>

        </section>

        {/* =====================================================
            ACCESS INFORMATION
        ===================================================== */}

        <section className="mt-6">

          <div className="flex flex-col gap-3 rounded-xl border border-[#D8E5EB] bg-[#F0F7FA] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-center gap-2.5">

              <ShieldCheck className="size-4 shrink-0 text-[#438BAF]" />

              <p className="text-xs leading-5 text-[#617986]">
                Users added here belong to your organization
                workspace and can access BRSR data according
                to their assigned role.
              </p>

            </div>

            <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wide text-[#438BAF]">
              Secure workspace
            </span>

          </div>

        </section>

      </main>
    </div>
  );
}