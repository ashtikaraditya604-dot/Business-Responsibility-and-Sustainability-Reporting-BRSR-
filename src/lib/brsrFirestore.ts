import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";

import {
  firestore,
} from "@/lib/firebase.config";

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
    const errorData = await response.json().catch(
      () => null,
    );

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
      file.type ||
      "application/octet-stream",
    uploadedAt: new Date(),
  };

  const existingSnapshot =
    await getDoc(evidenceRef);

  const existingData =
    existingSnapshot.exists()
      ? (existingSnapshot.data() as Partial<EvidenceMetadata>)
      : null;

  const existingFiles =
    Array.isArray(existingData?.files)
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