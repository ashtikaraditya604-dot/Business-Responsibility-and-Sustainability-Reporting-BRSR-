import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  getDoc,
  doc,
} from "firebase/firestore";

import { signOut } from "firebase/auth";

import { subscribeToAuth } from "@/lib/firebaseAuth";
import { getTenantUserByEmail } from "@/lib/brsrFirestore";

import {
  auth,
  firestore,
} from "@/lib/firebase.config";

import type { User } from "firebase/auth";

type UserRole =
  | "SuperAdmin"
  | "AppAdmin"
  | "AppUser"
  | "Verifier";

type TenantApplications = {
  brsr: boolean;
};

type UserProfile = {
  email?: string;
  name?: string;
  role?: string;
  tenantId?: string;
  tenantName?: string;
  status?: string;
};

type Tenant = {
  tenantId?: string;
  tenantName?: string;
  status?: string;
  applications?: {
    brsr?: boolean;
  };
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

  logout: () => Promise<void>;
};

const AuthContext =
  createContext<AuthContextValue | null>(null);


/*
 * SuperAdmin emails
 *
 * Add these to your .env file:
 *
 * VITE_BRSR_ADMIN_EMAIL1=
 * VITE_BRSR_ADMIN_EMAIL2=
 * VITE_BRSR_ADMIN_EMAIL3=
 */
function getSuperAdminEmails(): string[] {
  return [
    import.meta.env.VITE_BRSR_ADMIN_EMAIL1,
    import.meta.env.VITE_BRSR_ADMIN_EMAIL2,
    import.meta.env.VITE_BRSR_ADMIN_EMAIL3,
  ]
    .filter(
      (email): email is string =>
        Boolean(email),
    )
    .map((email) =>
      email.toLowerCase().trim(),
    );
}


export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] =
    useState<User | null>(null);

  const [role, setRole] =
    useState<UserRole | null>(null);

  const [tenantId, setTenantId] =
    useState<string | null>(null);

  const [tenantName, setTenantName] =
    useState<string | null>(null);

  const [profileDocId, setProfileDocId] =
    useState<string | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [authError, setAuthError] =
    useState<string | null>(null);

  const [
    tenantApplications,
    setTenantApplications,
  ] =
    useState<TenantApplications>({
      brsr: true,
    });


  const clearState = () => {
    setUser(null);
    setRole(null);
    setTenantId(null);
    setTenantName(null);
    setProfileDocId(null);
    setAuthError(null);

    setTenantApplications({
      brsr: true,
    });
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


  useEffect(() => {
    const unsubscribe =
      subscribeToAuth(
        async (currentUser) => {
          setLoading(true);
          setAuthError(null);


          /*
           * USER LOGGED OUT
           */
          if (!currentUser) {
            clearState();
            setLoading(false);
            return;
          }


          const email =
            (currentUser.email || "")
              .toLowerCase()
              .trim();


          const superAdmins =
            getSuperAdminEmails();


          /*
           * SUPER ADMIN
           *
           * SuperAdmin does not belong
           * to any tenant.
           */
          if (superAdmins.includes(email)) {
            const activeTenantId =
              sessionStorage.getItem("activeTenantLoginId");

            setUser(currentUser);
            setRole("SuperAdmin");
            setTenantId(activeTenantId);
            setTenantName(null);
            setProfileDocId(null);
            setTenantApplications({
              brsr: true,
            });
            setLoading(false);
            return;
          }

          /*
           * REGULAR TENANT USER
           *
           * Find the global user profile first,
           * then resolve the user's tenant-specific profile.
           */
          try {
            const globalUserRef = doc(
              firestore,
              "users",
              email,
            );

            const globalUserSnapshot = await getDoc(
              globalUserRef,
            );

            /*
             * User does not exist in the global users collection.
             */
            if (!globalUserSnapshot.exists()) {
              await signOut(auth);

              clearState();

              setAuthError(
                "Your account is not authorized. Please contact your administrator.",
              );

              setLoading(false);

              return;
            }

            const globalUserData =
              globalUserSnapshot.data();

            const tenantIds = Array.isArray(
              globalUserData["tenantIds"],
            )
              ? globalUserData["tenantIds"].filter(
                (id): id is string =>
                  typeof id === "string" &&
                  id.trim().length > 0,
              )
              : [];

            /*
             * User has no tenant assigned.
             */
            if (tenantIds.length === 0) {
              await signOut(auth);

              clearState();

              setAuthError(
                "Your account is not associated with an organization.",
              );

              setLoading(false);

              return;
            }

            /*
             * Use the previously selected tenant if it
             * belongs to this user. Otherwise use the
             * first assigned tenant.
             */
            const storedTenantId =
              sessionStorage.getItem(
                "activeTenantLoginId",
              );

            const activeTenantId =
              storedTenantId &&
                tenantIds.includes(storedTenantId)
                ? storedTenantId
                : tenantIds[0];

            if (!activeTenantId) {
              await signOut(auth);
              clearState();
              setAuthError(
                "Your account is not associated with an organization.",
              );
              setLoading(false);
              return;
            }

            /*
             * Load tenant master.
             */
            const tenantRef = doc(
              firestore,
              "Tenants",
              activeTenantId,
            );

            const tenantSnapshot = await getDoc(
              tenantRef,
            );

            /*
             * Tenant does not exist.
             */
            if (!tenantSnapshot.exists()) {
              await signOut(auth);

              clearState();

              setAuthError(
                "Your organization could not be found.",
              );

              setLoading(false);

              return;
            }

            const tenant =
              tenantSnapshot.data() as Tenant;

            /*
             * Tenant must be active.
             */
            if (
              tenant.status &&
              tenant.status !== "active"
            ) {
              await signOut(auth);

              clearState();

              setAuthError(
                "Your organization is inactive. Please contact the administrator.",
              );

              setLoading(false);

              return;
            }

            /*
             * Load the user's tenant-specific profile.
             */
            const profile =
              await getTenantUserByEmail(
                activeTenantId,
                email,
              );

            /*
             * Tenant-specific profile does not exist.
             */
            if (!profile) {
              await signOut(auth);

              clearState();

              setAuthError(
                "Your user profile could not be found.",
              );

              setLoading(false);

              return;
            }

            /*
             * Check user status.
             */
            if (profile.status !== "active") {
              await signOut(auth);

              clearState();

              setAuthError(
                "Your account is inactive. Please contact your administrator.",
              );

              setLoading(false);

              return;
            }

            /*
             * Validate role.
             */
            const validRoles: UserRole[] = [
              "AppAdmin",
              "AppUser",
              "Verifier",
            ];

            if (
              !profile.role ||
              !validRoles.includes(
                profile.role as UserRole,
              )
            ) {
              await signOut(auth);

              clearState();

              setAuthError(
                "Your account has an invalid role. Please contact your administrator.",
              );

              setLoading(false);

              return;
            }

            /*
             * Set authenticated tenant state.
             */
            setUser(currentUser);

            setRole(
              profile.role as UserRole,
            );

            setTenantId(activeTenantId);

            setTenantName(
              tenant.tenantName || null,
            );

            setProfileDocId(profile.id);

            /*
             * Application access.
             */
            setTenantApplications({
              brsr:
                tenant.applications?.brsr ??
                true,
            });

            setLoading(false);
          } catch (error) {
            console.error(
              "AuthContext: error loading profile",
              error,
            );

            await signOut(auth);

            clearState();

            setAuthError(
              "Could not load your organization profile. Please try again.",
            );

            setLoading(false);
          }
        },
      );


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

    isSuperAdmin:
      role === "SuperAdmin",

    isAppAdmin:
      role === "AppAdmin",

    isAppUser:
      role === "AppUser",

    isVerifier:
      role === "Verifier",

    isLoggedIn:
      !!user && !!role,

    logout,
  };


  return (
    <AuthContext.Provider
      value={value}
    >
      {children}
    </AuthContext.Provider>
  );
}


export function useAuth() {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider",
    );
  }

  return context;
}