import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { getDoc, doc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import type { User } from "firebase/auth";

import { subscribeToAuth } from "@/lib/firebaseAuth";
import { getTenantUserByEmail } from "@/lib/brsrFirestore";
import { auth, firestore } from "@/lib/firebase.config";

type UserRole = "SuperAdmin" | "AppAdmin" | "AppUser" | "Verifier";

type TenantApplications = {
  brsr: boolean;
};

type Tenant = {
  tenantName?: string;
  status?: string;
  applications?: {
    brsr?: boolean;
  };
};

type AvailableTenant = {
  tenantId: string;
  tenantName: string;
};

type AuthContextValue = {
  user: User | null;
  role: UserRole | null;
  tenantId: string | null;
  tenantName: string | null;
  profileDocId: string | null;
  loading: boolean;
  authError: string | null;
  tenantApplications: TenantApplications;

  isSuperAdmin: boolean;
  isAppAdmin: boolean;
  isAppUser: boolean;
  isVerifier: boolean;
  isLoggedIn: boolean;

  availableTenants: AvailableTenant[];
  needsTenantSelection: boolean;
  tenantSelectionError: string | null;
  selectTenant: (tenantId: string) => Promise<boolean>;

  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function getSuperAdminEmails(): string[] {
  return [
    import.meta.env.VITE_BRSR_ADMIN_EMAIL1,
    import.meta.env.VITE_BRSR_ADMIN_EMAIL2,
    import.meta.env.VITE_BRSR_ADMIN_EMAIL3,
  ]
    .filter((email): email is string => Boolean(email))
    .map((email) => email.toLowerCase().trim());
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [tenantName, setTenantName] = useState<string | null>(null);
  const [profileDocId, setProfileDocId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const [tenantApplications, setTenantApplications] =
    useState<TenantApplications>({ brsr: true });

  const [availableTenants, setAvailableTenants] = useState<
    AvailableTenant[]
  >([]);
  const [needsTenantSelection, setNeedsTenantSelection] = useState(false);
  const [tenantSelectionError, setTenantSelectionError] = useState<
    string | null
  >(null);

  const clearState = () => {
    setUser(null);
    setRole(null);
    setTenantId(null);
    setTenantName(null);
    setProfileDocId(null);
    setAuthError(null);
    setTenantApplications({ brsr: true });
    setAvailableTenants([]);
    setNeedsTenantSelection(false);
    setTenantSelectionError(null);
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } finally {
      clearState();

      localStorage.removeItem("brsr-report-id");
      localStorage.removeItem("brsr-tenant-id");

      sessionStorage.removeItem("activeTenantLoginId");
      sessionStorage.removeItem("activeTenantName");

      window.location.replace("/brsr/login");
    }
  };

  const selectTenant = async (selectedTenantId: string) => {
    if (!user?.email) {
      setTenantSelectionError(
        "Your login session could not be verified. Please sign in again.",
      );
      return false;
    }

    setTenantSelectionError(null);
    setLoading(true);

    try {
      const email = user.email.toLowerCase().trim();

      // Verify the user's global profile and tenant membership.
      const userSnapshot = await getDoc(doc(firestore, "users", email));

      if (!userSnapshot.exists()) {
        throw new Error("Your user profile could not be found.");
      }

      const userData = userSnapshot.data();
      const tenantIds: string[] = Array.isArray(userData["tenantIds"])
        ? userData["tenantIds"].filter(
          (id: unknown): id is string =>
            typeof id === "string" && id.trim().length > 0,
        )
        : [];

      if (!tenantIds.includes(selectedTenantId)) {
        throw new Error(
          "You are no longer associated with this organization.",
        );
      }

      // Load the selected tenant.
      const tenantSnapshot = await getDoc(
        doc(firestore, "Tenants", selectedTenantId),
      );

      if (!tenantSnapshot.exists()) {
        throw new Error("This organization could not be found.");
      }

      const tenant = tenantSnapshot.data() as Tenant;

      if (
        tenant.status &&
        tenant.status.toLowerCase() !== "active"
      ) {
        throw new Error(
          "This organization is inactive. Please choose another.",
        );
      }

      // Validate the user's membership, status, and role.
      const profile = await getTenantUserByEmail(
        selectedTenantId,
        email,
      );

      if (!profile) {
        throw new Error(
          "Your organization profile could not be found.",
        );
      }

      if (profile.status?.toLowerCase() !== "active") {
        throw new Error(
          "Your access to this organization is inactive.",
        );
      }

      const validRoles: UserRole[] = [
        "AppAdmin",
        "AppUser",
        "Verifier",
      ];

      if (!validRoles.includes(profile.role as UserRole)) {
        throw new Error(
          "Your role is not authorized to access this organization.",
        );
      }

      // Activate the selected organization.
      setRole(profile.role as UserRole);
      setTenantId(selectedTenantId);
      setTenantName(tenant.tenantName || null);
      setProfileDocId(profile.id);

      setTenantApplications({
        brsr: tenant.applications?.brsr ?? true,
      });

      sessionStorage.setItem("activeTenantLoginId", selectedTenantId);
      sessionStorage.setItem(
        "activeTenantName",
        tenant.tenantName || "",
      );

      setNeedsTenantSelection(false);
      setTenantSelectionError(null);

      return true;
    } catch (error) {
      console.error("AuthContext: error selecting tenant", error);

      setTenantSelectionError(
        error instanceof Error
          ? error.message
          : "Could not open this organization. Please try again.",
      );

      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = subscribeToAuth(async (currentUser) => {
      setLoading(true);
      setAuthError(null);

      // User logged out.
      if (!currentUser) {
        clearState();
        setLoading(false);
        return;
      }

      const email = (currentUser.email || "").toLowerCase().trim();
      const superAdmins = getSuperAdminEmails();

      // SuperAdmin behavior remains unchanged.
      if (superAdmins.includes(email)) {
        const activeTenantId = sessionStorage.getItem(
          "activeTenantLoginId",
        );

        setUser(currentUser);
        setRole("SuperAdmin");
        setTenantId(activeTenantId);
        setTenantName(null);
        setProfileDocId(null);
        setTenantApplications({ brsr: true });

        setAvailableTenants([]);
        setNeedsTenantSelection(false);
        setTenantSelectionError(null);

        setLoading(false);
        return;
      }

      try {
        // Load the global user profile.
        const globalUserSnapshot = await getDoc(
          doc(firestore, "users", email),
        );

        if (!globalUserSnapshot.exists()) {
          await signOut(auth);
          clearState();
          setAuthError(
            "Your account is not authorized. Please contact your administrator.",
          );
          setLoading(false);
          return;
        }

        const globalUserData = globalUserSnapshot.data();

        const tenantIds: string[] = Array.isArray(
          globalUserData["tenantIds"],
        )
          ? globalUserData["tenantIds"].filter(
            (id: unknown): id is string =>
              typeof id === "string" && id.trim().length > 0,
          )
          : [];

        if (tenantIds.length === 0) {
          await signOut(auth);
          clearState();
          setAuthError(
            "Your account is not associated with an organization.",
          );
          setLoading(false);
          return;
        }

        // Multi-tenant users must select an organization after every login.
        if (tenantIds.length > 1) {
          const tenantRecords = await Promise.all(
            tenantIds.map(
              async (id): Promise<AvailableTenant> => {
                const tenantSnapshot = await getDoc(
                  doc(firestore, "Tenants", id),
                );

                if (!tenantSnapshot.exists()) {
                  return {
                    tenantId: id,
                    tenantName: `Unavailable organization (${id})`,
                  };
                }

                const tenantData = tenantSnapshot.data() as Tenant;

                return {
                  tenantId: id,
                  tenantName:
                    tenantData.tenantName || `Organization (${id})`,
                };
              },
            ),
          );

          // Do not reuse a previously selected tenant.
          sessionStorage.removeItem("activeTenantLoginId");
          sessionStorage.removeItem("activeTenantName");

          setUser(currentUser);
          setRole(null);
          setTenantId(null);
          setTenantName(null);
          setProfileDocId(null);
          setTenantApplications({ brsr: true });

          setAvailableTenants(tenantRecords);
          setTenantSelectionError(null);
          setNeedsTenantSelection(true);

          setLoading(false);
          return;
        }

        // Single-tenant users continue directly.
        const activeTenantId = tenantIds[0];

        if (!activeTenantId) {
          await signOut(auth);
          clearState();
          setAuthError(
            "Your account is not associated with an organization.",
          );
          setLoading(false);
          return;
        }

        const tenantSnapshot = await getDoc(
          doc(firestore, "Tenants", activeTenantId),
        );

        if (!tenantSnapshot.exists()) {
          await signOut(auth);
          clearState();
          setAuthError("Your organization could not be found.");
          setLoading(false);
          return;
        }

        const tenant = tenantSnapshot.data() as Tenant;

        if (
          tenant.status &&
          tenant.status.toLowerCase() !== "active"
        ) {
          await signOut(auth);
          clearState();
          setAuthError(
            "Your organization is inactive. Please contact the administrator.",
          );
          setLoading(false);
          return;
        }

        const profile = await getTenantUserByEmail(
          activeTenantId,
          email,
        );

        if (!profile) {
          await signOut(auth);
          clearState();
          setAuthError("Your user profile could not be found.");
          setLoading(false);
          return;
        }

        if (profile.status?.toLowerCase() !== "active") {
          await signOut(auth);
          clearState();
          setAuthError(
            "Your account is inactive. Please contact your administrator.",
          );
          setLoading(false);
          return;
        }

        const validRoles: UserRole[] = [
          "AppAdmin",
          "AppUser",
          "Verifier",
        ];

        if (
          !profile.role ||
          !validRoles.includes(profile.role as UserRole)
        ) {
          await signOut(auth);
          clearState();
          setAuthError(
            "Your account has an invalid role. Please contact your administrator.",
          );
          setLoading(false);
          return;
        }

        // Set the authenticated tenant state.
        setUser(currentUser);
        setRole(profile.role as UserRole);
        setTenantId(activeTenantId);
        setTenantName(tenant.tenantName || null);
        setProfileDocId(profile.id);

        setTenantApplications({
          brsr: tenant.applications?.brsr ?? true,
        });

        setAvailableTenants([]);
        setNeedsTenantSelection(false);
        setTenantSelectionError(null);

        setLoading(false);
      } catch (error) {
        console.error("AuthContext: error loading profile", error);

        await signOut(auth);
        clearState();

        setAuthError(
          "Could not load your organization profile. Please try again.",
        );

        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const value: AuthContextValue = {
    user,
    role,
    tenantId,
    tenantName,
    profileDocId,
    loading,
    authError,
    tenantApplications,

    isSuperAdmin: role === "SuperAdmin",
    isAppAdmin: role === "AppAdmin",
    isAppUser: role === "AppUser",
    isVerifier: role === "Verifier",
    isLoggedIn: !!user && !!role,

    availableTenants,
    needsTenantSelection,
    tenantSelectionError,
    selectTenant,

    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
