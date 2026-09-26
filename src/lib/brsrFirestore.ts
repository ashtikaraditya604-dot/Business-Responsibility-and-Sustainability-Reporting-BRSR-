import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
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

  const userRef = doc(
    firestore,
    "Tenants",
    tenantId,
    "tenantUsers",
    userId,
  );

  const tenantUser: TenantUser = {
    id: userId,
    tenantId,
    email: user.email.trim().toLowerCase(),
    name: user.name.trim(),
    role: user.role,
    status: "active",
  };

  await setDoc(userRef, {
    ...tenantUser,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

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

  await updateDoc(userRef, {
    name: updates.name.trim(),
    email: updates.email.trim().toLowerCase(),
    role: updates.role,
    updatedAt: serverTimestamp(),
  });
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

  await deleteDoc(userRef);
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