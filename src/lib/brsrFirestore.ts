import {
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";

import { auth, firestore } from "@/lib/firebase.config";

export type EvidenceFile = {
  id: string;
  fileName: string;
  storagePath: string;
  downloadUrl: string;
  fileSize: number;
  contentType: string;
  uploadedAt?: unknown;
};

export type EvidenceMetadata = {
  disclosureId: string;
  files: EvidenceFile[];
};

export type TenantUserRole =
  | "AppAdmin"
  | "AppUser"
  | "Verifier";

export type TenantUser = {
  id: string;
  tenantId: string;
  email: string;
  name: string;
  phone: string;
  role: TenantUserRole;
  status: "active" | "inactive";
  createdAt?: unknown;
  updatedAt?: unknown;
};

type UserProfile = {
  email: string;
  name: string;
  tenantIds: string[];
  tenantNames?: Record<string, string>;
  tenantPhoneNumbers?: Record<string, string>;
  tenantRoles?: Record<string, TenantUserRole>;
  tenantStatuses?: Record<string, "active" | "inactive">;
  createdAt?: unknown;
  updatedAt?: unknown;
};

// --------------------------------
// Tenant User Management
// --------------------------------


export async function addTenantUser(
  tenantId: string,
  user: {
    email: string;
    name: string;
    phone: string;
    role: TenantUserRole;
  },
): Promise<TenantUser> {
  const normalizedEmail = user.email.trim().toLowerCase();
  const normalizedName = user.name.trim();
  const normalizedPhone = user.phone.trim();

  const userRef = doc(firestore, "users", normalizedEmail);
  const existingSnapshot = await getDoc(userRef);

  const existingData = existingSnapshot.exists()
    ? (existingSnapshot.data() as Partial<UserProfile>)
    : {};

  await setDoc(
    userRef,
    {
      email: normalizedEmail,
      name: existingData.name ?? normalizedName,

      tenantNames: {
        ...existingData.tenantNames,
        [tenantId]: normalizedName,
      },

      tenantPhoneNumbers: {
        ...existingData.tenantPhoneNumbers,
        [tenantId]: normalizedPhone,
      },

      tenantIds: arrayUnion(tenantId),

      tenantRoles: {
        ...existingData.tenantRoles,
        [tenantId]: user.role,
      },

      tenantStatuses: {
        ...existingData.tenantStatuses,
        [tenantId]: "active",
      },

      updatedAt: serverTimestamp(),

      ...(existingSnapshot.exists()
        ? {}
        : { createdAt: serverTimestamp() }),
    },
    { merge: true },
  );

  return {
    id: normalizedEmail,
    tenantId,
    email: normalizedEmail,
    name: normalizedName,
    phone: normalizedPhone,
    role: user.role,
    status: "active",
  };
}


export async function getTenantUsers(
  tenantId: string,
): Promise<TenantUser[]> {
  const usersRef = collection(firestore, "users");

  const usersQuery = query(
    usersRef,
    where("tenantIds", "array-contains", tenantId),
  );

  const snapshot = await getDocs(usersQuery);

  return snapshot.docs.map((userDoc) => {
    const userData = userDoc.data() as UserProfile;

    return {
      id: userDoc.id,
      tenantId,
      email: userData.email,
      phone: userData.tenantPhoneNumbers?.[tenantId] ?? "",
      name:
        userData.tenantNames?.[tenantId] ??
        userData.name ??
        userData.email,
      role: userData.tenantRoles?.[tenantId] ?? "AppUser",
      status: userData.tenantStatuses?.[tenantId] ?? "active",
      createdAt: userData.createdAt,
      updatedAt: userData.updatedAt,
    };
  });
}




export async function getTenantUserByEmail(
  tenantId: string,
  email: string,
): Promise<TenantUser | null> {
  const normalizedEmail = email.trim().toLowerCase();

  const userRef = doc(firestore, "users", normalizedEmail);
  const userSnapshot = await getDoc(userRef);

  if (!userSnapshot.exists()) {
    return null;
  }

  const userData = userSnapshot.data() as UserProfile;

  if (!userData.tenantIds?.includes(tenantId)) {
    return null;
  }

  return {
    id: userSnapshot.id,
    tenantId,
    email: userData.email,
    name:
      userData.tenantNames?.[tenantId] ??
      userData.name ??
      userData.email,
    phone: userData.tenantPhoneNumbers?.[tenantId] ?? "",
    role: userData.tenantRoles?.[tenantId] ?? "AppUser",
    status: userData.tenantStatuses?.[tenantId] ?? "active",
    createdAt: userData.createdAt,
    updatedAt: userData.updatedAt,
  };
}

export async function updateTenantUser(
  tenantId: string,
  userId: string,
  updates: {
    name: string;
    email: string;
    phone: string;
    role: TenantUserRole;
  },
): Promise<void> {
  const oldEmail = userId.trim().toLowerCase();
  const newEmail = updates.email.trim().toLowerCase();
  const newName = updates.name.trim();
  const newPhone = updates.phone.trim();

  const oldUserRef = doc(firestore, "users", oldEmail);
  const oldUserSnapshot = await getDoc(oldUserRef);

  if (!oldUserSnapshot.exists()) {
    throw new Error("Tenant user not found.");
  }

  const oldUserData = oldUserSnapshot.data() as UserProfile;

  if (!oldUserData.tenantIds?.includes(tenantId)) {
    throw new Error("User does not belong to this tenant.");
  }

  // Do not allow email changes through Firestore alone.
// Firebase Authentication email must also be updated.
if (oldEmail !== newEmail) {
  throw new Error(
    "Email changes are currently not supported. Please keep the existing email address."
  );
}

// Update the existing user's tenant-specific details.
await updateDoc(oldUserRef, {
  [`tenantNames.${tenantId}`]: newName,
  [`tenantPhoneNumbers.${tenantId}`]: newPhone,
  [`tenantRoles.${tenantId}`]: updates.role,
  updatedAt: serverTimestamp(),
});

  // Check whether the new email already exists.
  const newUserRef = doc(firestore, "users", newEmail);
  const newUserSnapshot = await getDoc(newUserRef);

  if (newUserSnapshot.exists()) {
    throw new Error(
      "A user with this email already exists. Use a different email.",
    );
  }

  const remainingTenantIds = oldUserData.tenantIds.filter(
    (id) => id !== tenantId,
  );

  const remainingRoles = { ...oldUserData.tenantRoles };
  const remainingStatuses = { ...oldUserData.tenantStatuses };
  const remainingNames = { ...oldUserData.tenantNames };
  const remainingPhoneNumbers = {
    ...oldUserData.tenantPhoneNumbers,
  };

  delete remainingRoles[tenantId];
  delete remainingStatuses[tenantId];
  delete remainingNames[tenantId];
  delete remainingPhoneNumbers[tenantId];

  // Create the new user document with the updated details.
  await setDoc(newUserRef, {
    ...oldUserData,
    email: newEmail,
    name: oldUserData.name || newName,

    tenantIds: [tenantId, ...remainingTenantIds],

    tenantNames: {
      ...remainingNames,
      [tenantId]: newName,
    },

    tenantPhoneNumbers: {
      ...remainingPhoneNumbers,
      [tenantId]: newPhone,
    },

    tenantRoles: {
      ...remainingRoles,
      [tenantId]: updates.role,
    },

    tenantStatuses: {
      ...remainingStatuses,
      [tenantId]:
        oldUserData.tenantStatuses?.[tenantId] ?? "active",
    },

    updatedAt: serverTimestamp(),
  });

  // Remove the old document or preserve its other tenant memberships.
  if (remainingTenantIds.length === 0) {
    await deleteDoc(oldUserRef);
  } else {
    await updateDoc(oldUserRef, {
      tenantIds: remainingTenantIds,
      tenantRoles: remainingRoles,
      tenantStatuses: remainingStatuses,
      tenantNames: remainingNames,
      tenantPhoneNumbers: remainingPhoneNumbers,
      updatedAt: serverTimestamp(),
    });
  }
}


export async function deleteTenantUser(
  tenantId: string,
  userId: string,
): Promise<void> {
  const normalizedEmail = userId.trim().toLowerCase();

  const userRef = doc(firestore, "users", normalizedEmail);
  const userSnapshot = await getDoc(userRef);

  if (!userSnapshot.exists()) {
    return;
  }

  const userData = userSnapshot.data() as UserProfile;

  if (!userData.tenantIds?.includes(tenantId)) {
    return;
  }

  const remainingTenantIds = userData.tenantIds.filter(
    (id) => id !== tenantId,
  );

  // Delete the complete user document if this was their only tenant.
  if (remainingTenantIds.length === 0) {
    await deleteDoc(userRef);
    return;
  }

  // Preserve information belonging to other tenants.
  const remainingRoles = { ...userData.tenantRoles };
  const remainingStatuses = { ...userData.tenantStatuses };
  const remainingNames = { ...userData.tenantNames };
  const remainingPhoneNumbers = {
    ...userData.tenantPhoneNumbers,
  };

  delete remainingRoles[tenantId];
  delete remainingStatuses[tenantId];
  delete remainingNames[tenantId];
  delete remainingPhoneNumbers[tenantId];

  await updateDoc(userRef, {
    tenantIds: remainingTenantIds,
    tenantRoles: remainingRoles,
    tenantStatuses: remainingStatuses,
    tenantNames: remainingNames,
    tenantPhoneNumbers: remainingPhoneNumbers,
    updatedAt: serverTimestamp(),
  });
}




// --------------------------------
// BRSR Report Data
// --------------------------------

export async function saveReportData(
  tenantId: string,
  reportId: string,
  data: {
    responses: Record<string, string>;

    tableResponses: Record<
      string,
      Record<string, string>
    >;

    matrixResponses: Record<
      string,
      string
    >;

    customResponses: Record<
      string,
      Record<string, string>
    >;

    tableRows: Record<
      string,
      Array<
        Record<string, string | number | null> & {
          __rowId?: string;
        }
      >
    >;
  },
) {
  const reportRef = doc(
    firestore,
    "Tenants",
    tenantId,
    "brsrReports",
    reportId,
  );

  await setDoc(
    reportRef,
    {
      tenantId,
      reportId,
      data,
      status: "draft",
      updatedAt: serverTimestamp(),
    },
    {
      merge: true,
    },
  );
}

export async function loadReportData(
  tenantId: string,
  reportId: string,
) {
  const reportRef = doc(
    firestore,
    "Tenants",
    tenantId,
    "brsrReports",
    reportId,
  );

  const snapshot = await getDoc(reportRef);

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.data();
}

// --------------------------------
// Cloudinary Evidence Management
// --------------------------------

export async function uploadEvidenceFile(
  tenantId: string,
  reportId: string,
  disclosureId: string,
  file: File,
): Promise<EvidenceMetadata> {
  const fileId = crypto.randomUUID();

  const cloudName = "savo2kbq";
  const uploadPreset = "brsr_evidence";

  if (!cloudName || !uploadPreset) {
    throw new Error(
      "Cloudinary upload configuration is missing.",
    );
  }

  const folder =
    `OmneVu-BRSR/v1/${tenantId}/${reportId}/evidence/${disclosureId}`;

  const formData = new FormData();

  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);
  formData.append("folder", folder);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
    {
      method: "POST",
      body: formData,
    },
  );

  if (!response.ok) {
    const errorData = await response
      .json()
      .catch(() => null);

    throw new Error(
      errorData?.error?.message ||
      "Failed to upload evidence file.",
    );
  }

  const cloudinaryData = await response.json();

  const evidenceRef = doc(
    firestore,
    "Tenants",
    tenantId,
    "brsrReports",
    reportId,
    "evidence",
    disclosureId,
  );

  const newFile: EvidenceFile = {
    id: fileId,
    fileName: file.name,
    storagePath: cloudinaryData.public_id,
    downloadUrl: cloudinaryData.secure_url,
    fileSize: file.size,
    contentType:
      file.type || "application/octet-stream",
    uploadedAt: new Date(),
  };

  const existingSnapshot = await getDoc(
    evidenceRef,
  );

  const existingData = existingSnapshot.exists()
    ? (existingSnapshot.data() as Partial<EvidenceMetadata>)
    : null;

  const existingFiles = Array.isArray(
    existingData?.files,
  )
    ? existingData.files
    : [];

  const evidenceData: EvidenceMetadata = {
    disclosureId,
    files: [
      ...existingFiles,
      newFile,
    ],
  };

  await setDoc(
    evidenceRef,
    {
      disclosureId,
      files: evidenceData.files,
      updatedAt: serverTimestamp(),
    },
    {
      merge: true,
    },
  );

  return evidenceData;
}

export async function loadEvidenceFiles(
  tenantId: string,
  reportId: string,
  disclosureId: string,
): Promise<EvidenceFile[]> {
  const evidenceRef = doc(
    firestore,
    "Tenants",
    tenantId,
    "brsrReports",
    reportId,
    "evidence",
    disclosureId,
  );

  const snapshot = await getDoc(
    evidenceRef,
  );

  if (!snapshot.exists()) {
    return [];
  }

  const evidenceData =
    snapshot.data() as Partial<EvidenceMetadata>;

  return Array.isArray(evidenceData.files)
    ? evidenceData.files
    : [];
}

// --------------------------------
// Permanent Tenant Deletion
// --------------------------------

export const tenantPurgeDeletesCloudinaryFiles =
  import.meta.env.VITE_TENANT_PURGE_FIRESTORE_ONLY !== true;

async function deleteTenantCloudinaryFiles(tenantId: string, idToken: string): Promise<void> {
  const configuredUrl = import.meta.env.VITE_TENANT_PURGE_API_URL?.trim();
  const purgeUrl = new URL(configuredUrl || "/api/brsr/tenant-purge", window.location.origin);
  if (purgeUrl.origin !== window.location.origin && purgeUrl.protocol !== "https:") {
    throw new Error("The tenant purge server must use HTTPS.");
  }

  // Clear files before removing their Firestore records.
  const cloudinaryResponse = await fetch(
    purgeUrl,
    {
      method: "POST",
      redirect: "error",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        tenantId,
      }),
    },
  );

  const contentType = cloudinaryResponse.headers.get("content-type");
  if (cloudinaryResponse.ok && contentType?.includes("text/html")) {
    throw new Error("This deployment has no tenant purge backend. Contact your BRSR administrator.");
  }

  const cleanupResult = await cloudinaryResponse.json().catch(() => null);
  if (!cloudinaryResponse.ok || cleanupResult?.success !== true) {
    throw new Error(
      typeof cleanupResult?.error === "string"
        ? cleanupResult.error
        : "The tenant’s file cleanup failed. Check that the app server is running and try again.",
    );
  }
}

export async function permanentlyDeleteTenant(tenantId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error("Sign in again to permanently delete a tenant.");

  const tenantRef = doc(firestore, "Tenants", tenantId);
  if (tenantPurgeDeletesCloudinaryFiles) {
    await deleteTenantCloudinaryFiles(tenantId, await user.getIdToken());
  } else {
    const tenant = await getDocFromServer(tenantRef);
    if (!tenant.exists()) return;
    if (tenant.data()["status"] !== "marked_for_deletion") {
      throw new Error("Mark this tenant for deletion before purging it.");
    }
  }

  // 2. Remove this tenant's membership from all users.
  const usersRef = collection(firestore, "users");

  const usersQuery = query(
    usersRef,
    where("tenantIds", "array-contains", tenantId),
  );

  const usersSnapshot = await getDocs(usersQuery);

  for (const userDoc of usersSnapshot.docs) {
    await deleteTenantUser(tenantId, userDoc.id);
  }


  // 3. Get all BRSR reports.
  const reportsRef = collection(
    firestore,
    "Tenants",
    tenantId,
    "brsrReports",
  );

  const reportsSnapshot =
    await getDocs(reportsRef);

  // 3. Delete each report and its evidence.
  for (const reportDoc of reportsSnapshot.docs) {
    const reportId = reportDoc.id;

    const evidenceRef = collection(
      firestore,
      "Tenants",
      tenantId,
      "brsrReports",
      reportId,
      "evidence",
    );

    const evidenceSnapshot =
      await getDocs(evidenceRef);

    for (const evidenceDoc of evidenceSnapshot.docs) {
      await deleteDoc(evidenceDoc.ref);
    }

    await deleteDoc(reportDoc.ref);
  }

  // 4. Finally delete the tenant document.
  await deleteDoc(tenantRef);
}
