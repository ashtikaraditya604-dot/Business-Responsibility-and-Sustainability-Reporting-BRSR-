import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  loadReportData,
  saveReportData,
} from "@/lib/brsrFirestore";

import {
  createReport,
} from "@/lib/brsrReports";

import { useAuth } from "@/context/AuthContext";

type BRSRData = {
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
};

type ReportIdentity = {
  tenantId: string;
  reportId: string;
};

type BRSRDataContextValue = {
  data: BRSRData;

  tenantId: string | null;

  identity: ReportIdentity | null;

  identityReady: boolean;

  loadingReport: boolean;

  saveData: () => Promise<void>;

  createNewReport: (
    reportingPeriod: string,
  ) => Promise<string>;

  loadExistingReport: (
    reportId: string,
  ) => Promise<void>;

  setResponse: (
    disclosureId: string,
    value: string,
  ) => void;

  setTableResponse: (
    disclosureId: string,
    rowKey: string,
    value: string,
  ) => void;

  setMatrixResponse: (
    cellKey: string,
    value: string,
  ) => void;

  setCustomResponse: (
    disclosureId: string,
    field: string,
    value: string,
  ) => void;

  setTableRows: (
    disclosureId: string,
    rows: Array<
      Record<string, string | number | null> & {
        __rowId?: string;
      }
    >,
  ) => void;
};

const BRSRDataContext =
  createContext<BRSRDataContextValue | null>(
    null,
  );

export function BRSRDataProvider({
  children,
}: {
  children: ReactNode;
}) {
  /*
   * Tenant comes from AuthContext for normal users.
   *
   * For SuperAdmin, the active tenant can come
   * from sessionStorage after a tenant is selected.
   */
  const {
    tenantId: authenticatedTenantId,
    loading: authLoading,
  } = useAuth();

  const activeTenantId =
    authenticatedTenantId ||
    (typeof window !== "undefined"
      ? sessionStorage.getItem(
          "activeTenantLoginId",
        )
      : null);

  const [identity, setIdentity] =
    useState<ReportIdentity | null>(() => {
      if (
        typeof window === "undefined"
      ) {
        return null;
      }

      const reportId =
        localStorage.getItem(
          "brsr-report-id",
        );

      /*
       * Tenant is intentionally not loaded
       * from localStorage.
       *
       * It must come from AuthContext or
       * the active tenant selected by SuperAdmin.
       */
      if (!reportId) {
        return null;
      }

      return null;
    });


    const [loadingReport, setLoadingReport] =
  useState(false);

const [identityReady, setIdentityReady] =
  useState(false);

const autoSaveTimer = useRef<
  ReturnType<typeof setTimeout> | null
>(null);

const hydratedReportRef =
  useRef<string | null>(null);

  const [data, setData] =
    useState<BRSRData>({
      responses: {},
      tableResponses: {},
      matrixResponses: {},
      customResponses: {},
      tableRows: {},
    });

  /*
   * Associate the stored report with
   * the current active tenant.
   */
  useEffect(() => {
  if (authLoading) {
    return;
  }

  if (!activeTenantId) {
    setIdentity(null);
    setIdentityReady(true);
    return;
  }

  const storedReportId =
    localStorage.getItem("brsr-report-id");

  if (!storedReportId) {
    setIdentity(null);
    setIdentityReady(true);
    return;
  }

  setIdentity({
    tenantId: activeTenantId,
    reportId: storedReportId,
  });

  setIdentityReady(true);
}, [
  activeTenantId,
  authLoading,
]);

  /*
   * Create a new BRSR report.
   */
  const createNewReport = async (
    reportingPeriod: string,
  ) => {
    if (!activeTenantId) {
      throw new Error(
        "No active tenant is available.",
      );
    }

    const report =
      await createReport(
        activeTenantId,
        reportingPeriod,
      );

    const newIdentity: ReportIdentity = {
      tenantId: activeTenantId,
      reportId: report.id,
    };

    setIdentity(newIdentity);

localStorage.setItem(
  "brsr-report-id",
  report.id,
);

setData({
  responses: {},
  tableResponses: {},
  matrixResponses: {},
  customResponses: {},
  tableRows: {},
});

hydratedReportRef.current = report.id;

    return report.id;
  };

  /*
   * Load an existing report.
   */
  const loadExistingReport = async (
    reportId: string,
  ) => {
    if (!activeTenantId) {
      return;
    }

    try {
      setLoadingReport(true);

      const reportData =
        await loadReportData(
          activeTenantId,
          reportId,
        );

      if (!reportData) {
        throw new Error(
          "Report data could not be found.",
        );
      }

      const savedData =
        reportData["data"] as
          | Partial<BRSRData>
          | undefined;

      const reportIdentity: ReportIdentity = {
        tenantId: activeTenantId,
        reportId,
      };

      setIdentity(
        reportIdentity,
      );

      localStorage.setItem(
        "brsr-report-id",
        reportId,
      );

      setData({
  responses:
    savedData?.responses ?? {},

  tableResponses:
    savedData?.tableResponses ?? {},

  matrixResponses:
    savedData?.matrixResponses ?? {},

  customResponses:
    savedData?.customResponses ?? {},

  tableRows:
    savedData?.tableRows ?? {},
});

hydratedReportRef.current = reportId;
    } catch (error) {
      console.error(
        "Failed to load BRSR report:",
        error,
      );

      throw error;
    } finally {
      setLoadingReport(false);
    }
  };

  useEffect(() => {
  if (authLoading) {
    return;
  }

  if (!activeTenantId) {
    return;
  }

  if (!identity?.reportId) {
    return;
  }

  if (hydratedReportRef.current === identity.reportId) {
    return;
  }

  void loadExistingReport(identity.reportId);
}, [
  authLoading,
  activeTenantId,
  identity?.reportId,
]);

  /*
 * Automatically save report data whenever
 * the user changes a field.
 */
useEffect(() => {
  if (authLoading) {
    return;
  }

  if (!identity) {
    return;
  }

  if (loadingReport) {
    return;
  }

  if (
    hydratedReportRef.current !==
    identity.reportId
  ) {
    return;
  }

  if (autoSaveTimer.current) {
    clearTimeout(autoSaveTimer.current);
  }

  autoSaveTimer.current = setTimeout(
    async () => {
      try {
        await saveReportData(
          identity.tenantId,
          identity.reportId,
          data,
        );

        console.log(
          "BRSR data auto-saved successfully",
        );
      } catch (error) {
        console.error(
          "BRSR auto-save failed:",
          error,
        );
      }
    },
    800,
  );

  return () => {
    if (autoSaveTimer.current) {
      clearTimeout(
        autoSaveTimer.current,
      );
    }
  };
}, [
  data,
  identity,
  authLoading,
  loadingReport,
]);

/*
 * Matrix response.
 */
const setMatrixResponse = (
  cellKey: string,
  value: string,
) => {
  setData((current) => ({
    ...current,

    matrixResponses: {
      ...current.matrixResponses,
      [cellKey]: value,
    },
  }));
};


  /*
   * Custom disclosure response.
   */
  const setCustomResponse = (
    disclosureId: string,
    field: string,
    value: string,
  ) => {
    setData((current) => ({
      ...current,

      customResponses: {
        ...current.customResponses,

        [disclosureId]: {
          ...current.customResponses[
            disclosureId
          ],

          [field]: value,
        },
      },
    }));
  };

  /*
   * Persistent table rows.
   */
  const setTableRows = (
    disclosureId: string,
    rows: Array<
      Record<string, string | number | null> & {
        __rowId?: string;
      }
    >,
  ) => {
    setData((current) => ({
      ...current,

      tableRows: {
        ...current.tableRows,

        [disclosureId]: rows,
      },
    }));
  };

  /*
   * Save current report data.
   */
  const saveData = async () => {
    if (!identity) {
      throw new Error(
        "No report is currently selected.",
      );
    }

    /*
     * Extra safety:
     *
     * Never save using a tenant different
     * from the active tenant.
     */
    if (
      identity.tenantId !==
      activeTenantId
    ) {
      throw new Error(
        "Tenant mismatch. The report cannot be saved.",
      );
    }

    await saveReportData(
      identity.tenantId,
      identity.reportId,
      data,
    );
  };

  const value =
    useMemo<BRSRDataContextValue>(
      () => ({
        data,

        tenantId:
          activeTenantId,

        identity,

        identityReady,

        loadingReport,

        saveData,

        createNewReport,

        loadExistingReport,

        setResponse: (
          disclosureId,
          value,
        ) => {
          setData((current) => ({
            ...current,

            responses: {
              ...current.responses,

              [disclosureId]:
                value,
            },
          }));
        },

        setTableResponse: (
          disclosureId,
          rowKey,
          value,
        ) => {
          setData((current) => ({
            ...current,

            tableResponses: {
              ...current.tableResponses,

              [disclosureId]: {
                ...current.tableResponses[
                  disclosureId
                ],

                [rowKey]: value,
              },
            },
          }));
        },

        setMatrixResponse,

        setCustomResponse,

        setTableRows,
      }),
      [
  data,
  identity,
  identityReady,
  activeTenantId,
  loadingReport,
],
    );

  return (
    <BRSRDataContext.Provider
      value={value}
    >
      {children}
    </BRSRDataContext.Provider>
  );
}

export function useBRSRData() {
  const context =
    useContext(BRSRDataContext);

  if (!context) {
    throw new Error(
      "useBRSRData must be used inside BRSRDataProvider",
    );
  }

  return context;
}