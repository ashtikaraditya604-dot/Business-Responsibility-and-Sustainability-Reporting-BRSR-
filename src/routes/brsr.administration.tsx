import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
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
  const [phone, setPhone] = useState("");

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
    setPhone("");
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
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setError("Please enter the user's name.");
      return;
    }

    if (!trimmedEmail) {
      setError("Please enter the user's email.");
      return;
    }

    if (!trimmedPhone) {
      setError("Please enter the user's phone number.");
      return;
    }

    const phoneDigits = trimmedPhone.replace(/\D/g, "");

    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      setError("Please enter a valid phone number.");
      return;
    }

    try {
      setAddingUser(true);
      setError(null);

      await addTenantUser(tenantId, {
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        role,
      });

      const tenantUsers = await getTenantUsers(tenantId);
      setUsers(tenantUsers);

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
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setError("Please enter the user's name.");
      return;
    }

    if (!trimmedEmail) {
      setError("Please enter the user's email.");
      return;
    }

    if (!trimmedPhone) {
      setError("Please enter the user's phone number.");
      return;
    }

    const phoneDigits = trimmedPhone.replace(/\D/g, "");

    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      setError("Please enter a valid phone number.");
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
          phone: trimmedPhone,
          role,
        },
      );

      const tenantUsers = await getTenantUsers(tenantId);
      setUsers(tenantUsers);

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
    setPhone(user.phone ?? "");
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
          <div className="rounded-2xl border border-[#C9DDE8] bg-white p-8 shadow-[0_18px_50px_rgba(7,27,43,0.07)]">
            <div className="flex size-11 items-center justify-center rounded-xl bg-[#EAF5FB]">
              <ShieldCheck className="size-5 text-[#2696CF]" />
            </div>

            <h1 className="mt-5 text-2xl font-bold text-[#071B2B]">
              Access Denied
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#718798]">
              You do not have permission to access
              Administration.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F8FAFC] text-[#071B2B]">

      {/* =====================================================
          BACKGROUND
      ===================================================== */}

      {/* Visible grid pattern */}
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.7]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(7,34,52,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(7,34,52,0.12) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      {/* Soft white layer to keep the grid subtle */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-white/35" />

      {/* Top-right decorative rings */}
      <div className="pointer-events-none fixed -right-40 -top-40 z-0 h-[520px] w-[520px] rounded-full border-[55px] border-[#E5F2F8]/80" />

      <div className="pointer-events-none fixed -right-24 -top-24 z-0 h-[360px] w-[360px] rounded-full border-[34px] border-[#DCEFF7]/70" />

      {/* Bottom-left decorative rings */}
      <div className="pointer-events-none fixed -bottom-48 -left-48 z-0 h-[520px] w-[520px] rounded-full border-[55px] border-[#E5F2F8]/70" />

      <div className="pointer-events-none fixed -bottom-28 -left-28 z-0 h-[340px] w-[340px] rounded-full border-[30px] border-[#DCEFF7]/60" />

      {/* =====================================================
          TOP ACCENT
      ===================================================== */}

      <div className="relative z-10 h-1 bg-[#35A6D8]" />

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}


      <main className="relative z-10 mx-auto max-w-6xl px-5 py-10 sm:px-6 lg:px-8 lg:py-12">
        {/* Back navigation */}
        <div className="mb-6 flex justify-start">
          <button
            type="button"
            onClick={() => {
              if (window.history.length > 1) {
                window.history.back();
              } else {
                window.location.assign("/brsr");
              }
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-[#C9DDE8] bg-white px-4 py-2.5 text-sm font-semibold text-[#0B2537] shadow-sm transition-colors hover:bg-[#F0F7FA]"
          >
            <ArrowLeft className="size-4" />
            Back
          </button>
        </div>

        {/* PAGE HEADER */}
        <section className="text-center">


          <div className="inline-flex items-center gap-2 rounded-full border border-[#C9DDE8] bg-white px-4 py-2 shadow-[0_3px_12px_rgba(7,27,43,0.06)]">
            <span className="size-2 rounded-full bg-[#35A6D8]" />

            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#287AA5]">
              ORGANIZATION ADMINISTRATION
            </span>
          </div>

          <h1 className="mx-auto mt-5 max-w-2xl text-4xl font-extrabold tracking-tight text-[#071B2B] sm:text-5xl">
            Manage your{" "}
            <span className="text-[#359BCC]">
              organization users.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-[#6C8799] sm:text-base">
            Add, update and manage the people who have access
            to your organization's BRSR workspace.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D5E8F0] bg-[#EDF7FB] px-3 py-1.5 text-[11px] font-medium text-[#327EA4]">
              <Users className="size-3.5" />
              User management
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D5E8F0] bg-[#EDF7FB] px-3 py-1.5 text-[11px] font-medium text-[#327EA4]">
              <ShieldCheck className="size-3.5" />
              Controlled access
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D5E8F0] bg-[#EDF7FB] px-3 py-1.5 text-[11px] font-medium text-[#327EA4]">
              <CheckCircle2 className="size-3.5" />
              Organization workspace
            </span>

          </div>
        </section>

        {/* =====================================================
            ORGANIZATION SUMMARY
        ===================================================== */}

        <section className="mt-9">

          <div className="rounded-2xl border border-[#C7DFEA] bg-white/95 p-6 shadow-[0_18px_50px_rgba(7,27,43,0.07)] backdrop-blur-sm sm:p-7">

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

              <div className="flex items-start gap-4">

                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-[#C8E4EF] bg-[#E8F5FA]">
                  <Users className="size-5 text-[#2994C6]" />
                </div>

                <div>

                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#3B8AAF]">
                    ORGANIZATION WORKSPACE
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-[#071B2B]">
                    {tenantName || "Current Organization"}
                  </h2>

                  <p className="mt-1 text-sm text-[#718898]">
                    Manage users and access for this BRSR workspace.
                  </p>

                </div>

              </div>

              <div className="rounded-xl border border-[#D3E5ED] bg-[#F3F9FC] px-4 py-3 sm:min-w-[250px]">

                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#7894A3]">
                  TENANT ID
                </p>

                <p className="mt-1 truncate text-xs font-medium text-[#304B5B]">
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

          <div className="overflow-hidden rounded-2xl border border-[#C7DFEA] bg-white/95 shadow-[0_18px_50px_rgba(7,27,43,0.07)] backdrop-blur-sm">

            {/* Header */}

            <div className="border-b border-[#DDEBF1] bg-[#EDF7FB] px-6 py-5 sm:px-7">

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div className="flex items-center gap-3">

                  <div className="flex size-10 items-center justify-center rounded-lg border border-[#C8E3EE] bg-white">
                    <ClipboardList className="size-4 text-[#2994C6]" />
                  </div>

                  <div>

                    <h2 className="text-lg font-bold text-[#071B2B]">
                      User Management
                    </h2>

                    <p className="mt-0.5 text-xs text-[#718898]">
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
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#082437] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_7px_18px_rgba(7,27,43,0.15)] transition-all hover:-translate-y-0.5 hover:bg-[#0D3148] hover:shadow-lg"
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
              <div className="border-b border-[#DDEBF1] bg-white px-6 py-6 sm:px-7">

                <div className="rounded-xl border border-[#D4E6ED] bg-[#F7FBFD] p-5">

                  <div className="flex items-start gap-3">

                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-[#C9E3EE] bg-[#E9F6FB]">
                      {editingUser ? (
                        <Pencil className="size-4 text-[#2994C6]" />
                      ) : (
                        <UserPlus className="size-4 text-[#2994C6]" />
                      )}
                    </div>

                    <div>

                      <h3 className="text-base font-bold text-[#071B2B]">
                        {editingUser
                          ? "Edit user"
                          : "Add a new user"}
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-[#718898]">
                        {editingUser
                          ? "Update the user's details and access role."
                          : "Add a member to your organization workspace."}
                      </p>

                    </div>

                  </div>

                  <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">

                    {/* Name */}

                    <div>

                      <label
                        htmlFor="user-name"
                        className="text-xs font-semibold text-[#304B5B]"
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
                        className="mt-2 h-11 w-full rounded-lg border border-[#C9DCE6] bg-white px-3.5 text-sm text-[#071B2B] outline-none transition placeholder:text-[#9AAAB4] focus:border-[#35A6D8] focus:ring-2 focus:ring-[#35A6D8]/15"
                      />

                    </div>

                    {/* Email */}

                    <div>

                      <label
                        htmlFor="user-email"
                        className="text-xs font-semibold text-[#304B5B]"
                      >
                        Email Address
                      </label>

                      <div className="relative mt-2">

                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#7894A3]" />

                        <input
                          id="user-email"
                          type="email"
                          value={email}
                          onChange={(event) =>
                            setEmail(event.target.value)
                          }
                          placeholder="Enter email address"
                          className="h-11 w-full rounded-lg border border-[#C9DCE6] bg-white pl-10 pr-3.5 text-sm text-[#071B2B] outline-none transition placeholder:text-[#9AAAB4] focus:border-[#35A6D8] focus:ring-2 focus:ring-[#35A6D8]/15"
                        />

                      </div>

                    </div>

                    {/* Phone Number */}
                    <div>
                      <label
                        htmlFor="user-phone"
                        className="text-xs font-semibold text-[#304B5B]"
                      >
                        Phone Number
                      </label>

                      <input
                        id="user-phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        placeholder="+91 9876543210"
                        className="mt-2 h-11 w-full rounded-lg border border-[#C9DCE6] bg-white px-3.5 text-sm text-[#071B2B] outline-none transition placeholder:text-[#9AAAB4] focus:border-[#35A6D8] focus:ring-2 focus:ring-[#35A6D8]/15"
                      />
                    </div>

                    {/* Role */}

                    <div>

                      <label
                        htmlFor="user-role"
                        className="text-xs font-semibold text-[#304B5B]"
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
                        className="mt-2 h-11 w-full rounded-lg border border-[#C9DCE6] bg-white px-3.5 text-sm text-[#071B2B] outline-none transition focus:border-[#35A6D8] focus:ring-2 focus:ring-[#35A6D8]/15"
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
                      className="rounded-lg border border-[#C9DCE6] bg-white px-5 py-2.5 text-sm font-semibold text-[#45606E] transition-colors hover:bg-[#F3F9FC]"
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
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#082437] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#0D3148] disabled:cursor-not-allowed disabled:opacity-50"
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

                  <h3 className="text-base font-bold text-[#071B2B]">
                    Tenant Users
                  </h3>

                  <p className="mt-1 text-xs text-[#7A8F9C]">
                    People currently associated with this organization.
                  </p>

                </div>

                {!loadingUsers && users.length > 0 && (
                  <span className="shrink-0 rounded-full border border-[#D3E8F1] bg-[#EDF7FB] px-3 py-1 text-[11px] font-semibold text-[#327EA4]">
                    {users.length}{" "}
                    {users.length === 1
                      ? "user"
                      : "users"}
                  </span>
                )}

              </div>

              {/* Loading */}

              {loadingUsers ? (
                <div className="mt-5 rounded-xl border border-[#D4E5EC] bg-[#F8FBFC] px-6 py-10 text-center">

                  <div className="mx-auto flex size-11 items-center justify-center rounded-xl bg-[#EAF6FB]">
                    <Users className="size-5 animate-pulse text-[#359BCC]" />
                  </div>

                  <p className="mt-3 text-sm font-medium text-[#304B5B]">
                    Loading users...
                  </p>

                  <p className="mt-1 text-xs text-[#8497A2]">
                    Retrieving your organization users.
                  </p>

                </div>
              ) : users.length === 0 ? (

                <div className="mt-5 rounded-xl border border-dashed border-[#C9DDE8] bg-[#F8FBFC] px-6 py-12 text-center">

                  <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-[#EAF6FB]">
                    <UserPlus className="size-5 text-[#359BCC]" />
                  </div>

                  <h4 className="mt-4 text-sm font-bold text-[#071B2B]">
                    No users yet
                  </h4>

                  <p className="mx-auto mt-1.5 max-w-sm text-xs leading-5 text-[#7A8F9C]">
                    Add users to give members of your organization
                    access to the BRSR workspace.
                  </p>

                  <button
                    type="button"
                    onClick={handleOpenAddUser}
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#082437] px-4 py-2.5 text-xs font-semibold text-white transition-all hover:bg-[#0D3148]"
                  >
                    <Plus className="size-3.5" />
                    Add First User
                  </button>

                </div>

              ) : (

                <div className="mt-5 overflow-hidden rounded-xl border border-[#D4E5EC]">

                  {/* Desktop table header */}

                  <div className="hidden grid-cols-[1.1fr_1.5fr_1.1fr_1fr_0.8fr_0.7fr] border-b border-[#D4E5EC] bg-[#F1F8FB] px-5 py-3.5 text-[11px] font-bold uppercase tracking-wide text-[#607986] md:grid">

                    <span>Name</span>

                    <span>Email</span>

                    <span>Phone Number</span>

                    <span>Role</span>

                    <span>Status</span>

                    <span className="text-right">
                      Actions
                    </span>

                  </div>

                  {users.map((user) => (

                    <div
                      key={user.id}
                      className="border-b border-[#E7EEF2] px-5 py-5 last:border-b-0 hover:bg-[#F9FCFD]"
                    >

                      {/* Desktop */}

                      <div className="hidden grid-cols-[1.1fr_1.5fr_1.1fr_1fr_0.8fr_0.7fr] items-center gap-4 md:grid">

                        <div className="min-w-0">

                          <p className="truncate text-sm font-semibold text-[#071B2B]">
                            {user.name}
                          </p>

                        </div>

                        <div className="flex min-w-0 items-center gap-2">

                          <Mail className="size-3.5 shrink-0 text-[#7894A3]" />

                          <p className="truncate text-sm text-[#526A77]">
                            {user.email}
                          </p>

                        </div>

                        {/* Phone Number */}
                        <div className="min-w-0">
                          <p className="truncate text-sm text-[#526A77]">
                            {user.phone || "—"}
                          </p>
                        </div>

                        {/* Role */}
                        <div>
                          <span className="inline-flex rounded-full border border-[#D3E7EF] bg-[#EDF7FB] px-2.5 py-1 text-[11px] font-semibold text-[#327EA4]">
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
                            className="flex size-8 items-center justify-center rounded-lg border border-[#C9E0EA] text-[#2994C6] transition-colors hover:bg-[#EDF7FB]"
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

                            <p className="truncate text-sm font-semibold text-[#071B2B]">
                              {user.name}
                            </p>

                            <div className="mt-1 flex items-center gap-2">

                              <Mail className="size-3.5 shrink-0 text-[#7894A3]" />

                              <p className="truncate text-xs text-[#607986]">
                                {user.email}
                              </p>

                            </div>

                            <p className="mt-1 text-xs text-[#607986]">
                              Phone: {user.phone || "—"}
                            </p>

                          </div>

                          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#43815C]">

                            <span className="size-1.5 rounded-full bg-[#5DAD78]" />

                            <span className="capitalize">
                              {user.status}
                            </span>

                          </span>

                        </div>

                        <div className="mt-4 flex items-center justify-between gap-3">

                          <span className="inline-flex rounded-full border border-[#D3E7EF] bg-[#EDF7FB] px-2.5 py-1 text-[11px] font-semibold text-[#327EA4]">
                            {getRoleLabel(user.role)}
                          </span>

                          <div className="flex gap-2">

                            <button
                              type="button"
                              onClick={() =>
                                startEditingUser(user)
                              }
                              className="flex size-8 items-center justify-center rounded-lg border border-[#C9E0EA] text-[#2994C6]"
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

          <div className="flex flex-col gap-3 rounded-xl border border-[#CFE3EB] bg-[#EDF7FB] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-center gap-2.5">

              <ShieldCheck className="size-4 shrink-0 text-[#2994C6]" />

              <p className="text-xs leading-5 text-[#617986]">
                Users added here belong to your organization
                workspace and can access BRSR data according
                to their assigned role.
              </p>

            </div>

            <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wide text-[#2994C6]">
              Secure workspace
            </span>

          </div>

        </section>

      </main>
    </div>
  );
}