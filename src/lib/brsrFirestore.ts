import {
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";

import { firestore } from "@/lib/firebase.config";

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
  role: TenantUserRole;
  status: "active" | "inactive";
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
    role: TenantUserRole;
  },
): Promise<TenantUser> {
  const userId = crypto.randomUUID();

  const normalizedEmail = user.email.trim().toLowerCase();
  const normalizedName = user.name.trim();

  const userRef = doc(
    firestore,
    "Tenants",
    tenantId,
    "tenantUsers",
    userId,
  );

  const globalUserRef = doc(
    firestore,
    "users",
    normalizedEmail,
  );

  const tenantUser: TenantUser = {
    id: userId,
    tenantId,
    email: normalizedEmail,
    name: normalizedName,
    role: user.role,
    status: "active",
  };

  // Tenant-specific user profile
  await setDoc(userRef, {
    ...tenantUser,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Global user profile
  await setDoc(
    globalUserRef,
    {
      email: normalizedEmail,
      name: normalizedName,
      tenantIds: arrayUnion(tenantId),
    },
    {
      merge: true,
    },
  );

  return tenantUser;
}

export async function getTenantUsers(
  tenantId: string,
): Promise<TenantUser[]> {
  const usersRef = collection(
    firestore,
    "Tenants",
    tenantId,
    "tenantUsers",
  );

  const snapshot = await getDocs(usersRef);

  return snapshot.docs.map((userDoc) => ({
    id: userDoc.id,
    ...(userDoc.data() as Omit<TenantUser, "id">),
  }));
}

export async function getTenantUserByEmail(
  tenantId: string,
  email: string,
): Promise<TenantUser | null> {
  const normalizedEmail = email.trim().toLowerCase();

  const usersRef = collection(
    firestore,
    "Tenants",
    tenantId,
    "tenantUsers",
  );

  const userQuery = query(
    usersRef,
    where("email", "==", normalizedEmail),
  );

  const snapshot = await getDocs(userQuery);

  if (snapshot.empty) {
    return null;
  }

  const userDoc = snapshot.docs[0];

  if (!userDoc) {
    return null;
  }

  return {
    id: userDoc.id,
    ...(userDoc.data() as Omit<TenantUser, "id">),
  };
}

export async function updateTenantUser(
  tenantId: string,
  userId: string,
  updates: {
    name: string;
    email: string;
    role: TenantUserRole;
  },
): Promise<void> {
  const userRef = doc(
    firestore,
    "Tenants",
    tenantId,
    "tenantUsers",
    userId,
  );

  const currentSnapshot = await getDoc(userRef);

  if (!currentSnapshot.exists()) {
    throw new Error("Tenant user not found.");
  }

  const currentUser =
    currentSnapshot.data() as Omit<TenantUser, "id">;

  const oldEmail = currentUser.email.trim().toLowerCase();
  const newEmail = updates.email.trim().toLowerCase();
  const newName = updates.name.trim();

  await updateDoc(userRef, {
    name: newName,
    email: newEmail,
    role: updates.role,
    updatedAt: serverTimestamp(),
  });

  // Email changed
  if (oldEmail !== newEmail) {
    const oldGlobalUserRef = doc(
      firestore,
      "users",
      oldEmail,
    );

    const newGlobalUserRef = doc(
      firestore,
      "users",
      newEmail,
    );

    const oldGlobalSnapshot = await getDoc(
      oldGlobalUserRef,
    );

    if (oldGlobalSnapshot.exists()) {
      const oldGlobalData = oldGlobalSnapshot.data();

      const oldTenantIds = Array.isArray(
        oldGlobalData["tenantIds"],
      )
        ? oldGlobalData["tenantIds"]
        : [];

      const remainingTenantIds =
        oldTenantIds.filter(
          (id: string) => id !== tenantId,
        );

      if (remainingTenantIds.length === 0) {
        await deleteDoc(oldGlobalUserRef);
      } else {
        await updateDoc(oldGlobalUserRef, {
          tenantIds: arrayRemove(tenantId),
        });
      }
    }

    await setDoc(
      newGlobalUserRef,
      {
        email: newEmail,
        name: newName,
        tenantIds: arrayUnion(tenantId),
      },
      {
        merge: true,
      },
    );
  } else {
    // Only name changed
    await setDoc(
      doc(firestore, "users", newEmail),
      {
        email: newEmail,
        name: newName,
        tenantIds: arrayUnion(tenantId),
      },
      {
        merge: true,
      },
    );
  }
}

export async function deleteTenantUser(
  tenantId: string,
  userId: string,
): Promise<void> {
  const userRef = doc(
    firestore,
    "Tenants",
    tenantId,
    "tenantUsers",
    userId,
  );

  const userSnapshot = await getDoc(userRef);

  if (!userSnapshot.exists()) {
    return;
  }

  const userData =
    userSnapshot.data() as Omit<TenantUser, "id">;

  const normalizedEmail =
    userData.email.trim().toLowerCase();

  const globalUserRef = doc(
    firestore,
    "users",
    normalizedEmail,
  );

  const globalUserSnapshot = await getDoc(
    globalUserRef,
  );

  // Remove tenant-specific profile
  await deleteDoc(userRef);

  // Remove this tenant from the global user profile
  if (globalUserSnapshot.exists()) {
    const globalUserData =
      globalUserSnapshot.data();

    const tenantIds = Array.isArray(
      globalUserData["tenantIds"],
    )
      ? globalUserData["tenantIds"]
      : [];

    const remainingTenantIds =
      tenantIds.filter(
        (id: string) => id !== tenantId,
      );

    if (remainingTenantIds.length === 0) {
      await deleteDoc(globalUserRef);
    } else {
      await updateDoc(globalUserRef, {
        tenantIds: arrayRemove(tenantId),
      });
    }
  }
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
    `OmneVu-BRSR/${tenantId}/${reportId}/evidence/${disclosureId}`;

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

export async function permanentlyDeleteTenant(
  tenantId: string,
): Promise<void> {
  // 1. Delete the complete tenant folder
  //    from Cloudinary.
  const cloudinaryResponse = await fetch(
    "/brsr/tenant-purge",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tenantId,
      }),
    },
  );

  if (!cloudinaryResponse.ok) {
    const errorData =
      await cloudinaryResponse
        .json()
        .catch(() => null);

    throw new Error(
      errorData?.error ||
      "Failed to delete Cloudinary tenant files.",
    );
  }
  // 2. Delete all tenant users and update
  //    their global /users documents.
  const tenantUsersRef = collection(
    firestore,
    "Tenants",
    tenantId,
    "tenantUsers",
  );

  const tenantUsersSnapshot =
    await getDocs(tenantUsersRef);

  for (const userDoc of tenantUsersSnapshot.docs) {
    await deleteTenantUser(
      tenantId,
      userDoc.id,
    );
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
  const tenantRef = doc(
    firestore,
    "Tenants",
    tenantId,
  );

  await deleteDoc(tenantRef);
}