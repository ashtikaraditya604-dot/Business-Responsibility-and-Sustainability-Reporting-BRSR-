import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import { firestore } from "@/lib/firebase.config";

export type BRSRReport = {
  id: string;
  tenantId: string;
  reportingPeriod: string;
  status: "draft" | "submitted" | "approved" | "archived";
  createdAt?: unknown;
  updatedAt?: unknown;
};

export async function createReport(
  tenantId: string,
  reportingPeriod: string,
) {
  const reportId = crypto.randomUUID();

  const reportRef = doc(
    firestore,
    "Tenants",
    tenantId,
    "brsrReports",
    reportId,
  );

  const reportData = {
    id: reportId,
    tenantId,
    reportingPeriod,
    status: "draft",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(reportRef, reportData);

  return {
    id: reportId,
    tenantId,
    reportingPeriod,
    status: "draft" as const,
  };
}

export async function getReports(
  tenantId: string,
) {
  const reportsRef = collection(
    firestore,
    "Tenants",
    tenantId,
    "brsrReports",
  );

  const snapshot = await getDocs(reportsRef);

  return snapshot.docs.map(
    (reportDoc) =>
      reportDoc.data() as BRSRReport,
  );
}

export async function deleteReport(
  tenantId: string,
  reportId: string,
) {
  // 1. Delete Cloudinary files first.
  const cloudinaryResponse = await fetch(
    "/brsr-delete-report",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tenantId,
        reportId,
      }),
    },
  );

  if (!cloudinaryResponse.ok) {
    const errorData =
      await cloudinaryResponse.json().catch(
        () => null,
      );

    throw new Error(
      errorData?.error ||
        "Failed to delete report files from Cloudinary.",
    );
  }

  // 2. Delete Firebase evidence documents.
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

  // 3. Delete the Firebase report itself.
  const reportRef = doc(
    firestore,
    "Tenants",
    tenantId,
    "brsrReports",
    reportId,
  );

  await deleteDoc(reportRef);
}

export async function getReport(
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

  return snapshot.data() as BRSRReport;
}