import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { Download, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  downloadCsv,
  slugifyFilename,
  tableToCsv,
} from "@/lib/csv";
import type { DisclosureTable } from "@/data/types";
import { useBRSRData } from "@/context/BRSRDataContext";

const PENDING_TEXT =
  /pending|not supplied|not yet|under review|nomination/i;


/* =========================================================
   EDITABLE CELL
   ========================================================= */

function EditableCell({
  value,
  onChange,
  placeholder = "Click to add response",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const resizeTextarea = (element: HTMLTextAreaElement) => {
    element.style.height = "auto";

    const minHeight = 48;

    element.style.height = `${Math.max(
      element.scrollHeight,
      minHeight,
    )}px`;
  };

  useEffect(() => {
    if (textareaRef.current) {
      resizeTextarea(textareaRef.current);
    }
  }, [value]);

  return (
    <textarea
      ref={textareaRef}
      value={value}
      placeholder={placeholder}
      rows={1}
      dir="ltr"
      onChange={(event) => {
        onChange(event.target.value);
        resizeTextarea(event.currentTarget);
      }}
      onInput={(event) => {
        resizeTextarea(event.currentTarget);
      }}
      className="
        block
        w-full
        min-w-0
        min-h-[48px]
        resize-none
        overflow-hidden
        border-0
        bg-transparent
        p-0
        m-0
        text-left
        text-[0.95rem]
        leading-6
        text-foreground
        placeholder:text-muted-foreground/20
        outline-none
        focus:outline-none
        whitespace-pre-wrap
        break-words
        [overflow-wrap:anywhere]
        cursor-text
      "
      style={{
        direction: "ltr",
        textAlign: "left",
        background: "transparent",
      }}
    />
  );
}


/* =========================================================
   COLUMN WIDTHS
   ========================================================= */

function getColumnWidth(
  table: DisclosureTable,
  index: number,
): string {
  const count = table.columns.length;

  /*
   * Material issues table
   *
   * S. No. | Material issue | R/O | Rationale |
   * Approach | Financial implications
   */
  if (
    table.caption ===
    "Material issues identified"
  ) {
    const widths = [
      "7%",   // S. No.
      "18%",  // Material issue
      "17%",  // Risk / Opportunity
      "16%",  // Rationale
      "20%",  // Approach
      "22%",  // Financial implications
    ];

    return widths[index] ?? `${100 / count}%`;
  }

  /*
   * Tables beginning with S. No.
   */
  if (table.columns[0]?.key === "sno") {
    if (count === 4) {
      const widths = [
        "8%",
        "27%",
        "45%",
        "20%",
      ];

      return widths[index] ?? `${100 / count}%`;
    }

    if (count === 3) {
      const widths = [
        "8%",
        "52%",
        "40%",
      ];

      return widths[index] ?? `${100 / count}%`;
    }

    if (count === 2) {
      const widths = [
        "35%",
        "65%",
      ];

      return widths[index] ?? `${100 / count}%`;
    }
  }

  /*
   * Generic 6-column table
   */
  if (count === 6) {
    const widths = [
      "20%",
      "16%",
      "16%",
      "16%",
      "16%",
      "16%",
    ];

    return widths[index] ?? `${100 / count}%`;
  }

  /*
   * Generic 5-column table
   */
  if (count === 5) {
    const widths = [
      "20%",  // Stakeholder group
      "24%",  // Grievance redressal mechanism
      "18%",  // Filed during the period
      "18%",  // Pending at close
      "20%",  // Remarks
    ];

    return widths[index] ?? `${100 / count}%`;
  }

  /*
   * Generic 4-column table
   */
  if (count === 4) {
    return "25%";
  }

  /*
   * Generic 3-column table
   */
  if (count === 3) {
    const widths = [
      "34%",
      "33%",
      "33%",
    ];

    return widths[index] ?? `${100 / count}%`;
  }

  /*
   * Generic 2-column table
   */
  if (count === 2) {
    const widths = [
      "45%",
      "55%",
    ];

    return widths[index] ?? `${100 / count}%`;
  }

  return `${100 / count}%`;
}


/* =========================================================
   DETERMINE WHICH COLUMNS ARE EDITABLE
   ========================================================= */

function isEditableColumn(
  table: DisclosureTable,
  columnIndex: number,
  columnKey: string,
  isNewRow = false,
): boolean {
  if (isNewRow) {
    return columnKey !== "sno";
  }
  /*
   * Entity details
   * Only Response is editable.
   */
  const hasResponse = table.columns.some(
    (col) => col.key === "response",
  );

  const hasDataStatus = table.columns.some(
    (col) =>
      col.key === "flag" ||
      col.label.toLowerCase() === "data status",
  );

  if (hasResponse && hasDataStatus) {
    return columnKey === "response";
  }

  /*
   * Business activities
   */
  if (table.caption === "Business activities") {
    return columnKey === "sub" || columnKey === "share";
  }

  /*
   * Products/services
   */
  if (
    table.caption ===
    "Product families proposed for validation"
  ) {
    return (
      columnKey === "product" ||
      columnKey === "nic" ||
      columnKey === "share"
    );
  }

  /*
   * Locations
   */
  if (
    table.caption ===
    "Locations of plants and offices"
  ) {
    return (
      columnKey === "plants" ||
      columnKey === "offices" ||
      columnKey === "total"
    );
  }

  /*
   * Markets served
   */
  if (table.caption === "Markets served") {
    return columnKey === "value";
  }

  /*
 * P1 awareness programmes
 */
  if (
    table.caption === "Awareness programmes coverage" ||
    table.caption === "Value chain awareness programmes"
  ) {
    return (
      columnKey === "programmes" ||
      columnKey === "topics" ||
      columnKey === "coverage"
    );
  }

  /*
   * P1 monetary and non-monetary proceedings
   *
   * Type = fixed
   * All other fields = editable
   */
  if (
    table.caption === "Monetary proceedings" ||
    table.caption === "Non-monetary proceedings"
  ) {
    return columnKey !== "type";
  }

  /*
   * P2 — Reclaimed products and packaging
   *
   * Category is fixed.
   * Re-used, recycled and safely disposed values are editable.
   */
  if (table.caption === "Reclaimed products and packaging (MT)") {
    return (
      columnKey === "reused" ||
      columnKey === "recycled" ||
      columnKey === "disposed"
    );
  }

  /*
   * P2 — Reclaimed products as percentage of products sold
   *
   * Product category is fixed.
   * Percentage is editable.
   */
  if (table.caption === "Reclaimed products as % of products sold") {
    return columnKey === "pct";
  }

  /*
   * P2 — Life Cycle Assessments
   *
   * All LCA fields are editable.
   */
  if (table.caption === "Life Cycle Assessments") {
    return true;
  }

  /*
   * Material responsible business conduct issues
   *
   * S. No.              -> NOT editable
   * Material issue      -> NOT editable
   * Risk / Opportunity  -> editable
   * Rationale           -> editable
   * Mitigation          -> editable
   * Financial impact   -> editable
   */
  if (table.caption === "Material issues identified") {
    return (
      columnKey === "ro" ||
      columnKey === "rationale" ||
      columnKey === "mitigation" ||
      columnKey === "impact"
    );
  }

  /*
   * All other tables:
   * First column = category/description
   * Remaining columns = editable
   */
  return columnIndex > 0;
}

function getSectionHeading(
  table: DisclosureTable,
  rowIndex: number,
): string | null {
  if (
    table.caption !==
    "Material issues identified"
  ) {
    return null;
  }

  if (rowIndex === 0) {
    return "Environment";
  }

  if (rowIndex === 5) {
    return "Social";
  }

  if (rowIndex === 8) {
    return "Other Material Responsible Business Conduct Topic(s)";
  }

  return null;
}

function isAddableTable(table: DisclosureTable): boolean {
  return (
    table.caption === "Awareness programmes coverage" ||
    table.caption === "Product families proposed for validation" ||
    table.caption === "Monetary proceedings" ||
    table.caption === "Non-monetary proceedings" ||
    table.caption === "Value chain awareness programmes" ||
    table.caption === "Related entities" ||

    // Principle 6
    table.caption === "Operations in ecologically sensitive areas" ||
    table.caption === "Environmental Impact Assessments" ||
    table.caption === "Environmental compliance" ||
    table.caption === "Resource efficiency initiatives" ||

    // Principle 7
    table.caption === "Trade and industry affiliations" ||
    table.caption === "Adverse orders relating to anti-competitive conduct" ||
    table.caption === "Public policy positions" ||

    // Principle 8
    table.caption === "Social Impact Assessments" ||
    table.caption === "Rehabilitation and resettlement projects" ||
    table.caption === "CSR projects in aspirational districts" ||
    table.caption === "Traditional-knowledge intellectual property" ||
    table.caption === "CSR beneficiaries"
  );
}

type TableRow = Record<
  string,
  string | number | null
> & {
  __rowId?: string;
};

function createEmptyRow(
  table: DisclosureTable,
  sno?: number,
): TableRow {
  const row: TableRow = {};

  table.columns.forEach((column) => {
    row[column.key] = "";
  });

  if (
    sno !== undefined &&
    table.columns.some((column) => column.key === "sno")
  ) {
    row["sno"] = String(sno);
  }

  return row;
}

function createRowId() {
  return crypto.randomUUID();
}

/* =========================================================
   DATA TABLE
   ========================================================= */

export function DataTable({
  table,
  exportName,
  exportMeta = [],
  disclosureId,
  readOnly = false,
}: {
  table: DisclosureTable;
  exportName: string;
  exportMeta?: string[];
  disclosureId?: string;
  readOnly?: boolean;
}) {
  const {
    data,
    setTableResponse,
    setTableRows,
  } = useBRSRData();

  const [editedRows, setEditedRows] =
    useState<
      Record<
        number,
        Record<string, string>
      >
    >({});

  /*
   * Combine original table data with
   * anything the user has typed.
   */

  const persistedRows =
    disclosureId
      ? data.tableRows[disclosureId] ?? []
      : [];

  const displayRows =
    table.rows.length === 0 && isAddableTable(table)
      ? persistedRows.length > 0
        ? persistedRows
        : [
          {
            ...createEmptyRow(
              table,
              table.columns.some(
                (column) => column.key === "sno",
              )
                ? 1
                : undefined,
            ),
            __rowId: "initial-row",
          },
        ]
      : [
        ...table.rows,
        ...persistedRows,
      ];

  const editedTable: DisclosureTable = {
    ...table,
    rows: displayRows.map((row, rowIndex) => ({
      ...row,
      ...(editedRows[rowIndex] ?? {}),
    })),
  };

  const addRow = () => {
  if (!disclosureId) {
    return;
  }

  const hasSnoColumn = table.columns.some(
    (column) => column.key === "sno",
  );

  /*
   * Start with the rows already persisted in the context.
   */
  let rowsToPersist = [...persistedRows];

  /*
   * If this is an initially empty addable table,
   * the first row is generated only for display.
   *
   * Before adding another row, persist that first row
   * so it does not disappear.
   */
  if (
    rowsToPersist.length === 0 &&
    table.rows.length === 0 &&
    displayRows.length > 0
  ) {
    const firstRow = displayRows[0];

    if (firstRow) {
      rowsToPersist.push({
        ...firstRow,
        __rowId:
          typeof firstRow["__rowId"] === "string"
            ? firstRow["__rowId"]
            : "initial-row",
      });
    }
  }

  /*
   * Calculate the next S. NO. from the rows that
   * are actually going to be persisted.
   */
  let nextSno = 1;

  if (hasSnoColumn) {
    const existingSnos = rowsToPersist
      .map((row) => Number(row["sno"]))
      .filter((value) => Number.isFinite(value));

    if (existingSnos.length > 0) {
      nextSno = Math.max(...existingSnos) + 1;
    }
  }

  /*
   * Create the new row.
   */
  const newRow = {
    ...createEmptyRow(
      table,
      hasSnoColumn ? nextSno : undefined,
    ),
    __rowId: createRowId(),
  };

  /*
   * Save both the existing rows and the new row.
   */
  setTableRows(disclosureId, [
    ...rowsToPersist,
    newRow,
  ]);
};


  return (
    <figure className="my-5">

      {/* =====================================================
          CAPTION + EXPORT
          ===================================================== */}

      {!readOnly && (
        <div className="flex justify-end gap-2">
          {isAddableTable(table) && (
            <Button
              type="button"
              variant="outline"
              onClick={addRow}
            >
              <Plus aria-hidden="true" className="size-4" />
              Add
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={() =>
              downloadCsv(
                `${slugifyFilename(exportName)}.csv`,
                tableToCsv(editedTable),
              )
            }
          >
            <Download aria-hidden="true" className="size-4" />
            Export CSV
          </Button>
        </div>
      )}


      {/* =====================================================
          TABLE
          ===================================================== */}

      <div
        className="
    data-table-scroll
    relative
    max-h-[34rem]
    overflow-auto
    rounded-xl
    border
    border-border
    bg-surface
    shadow-[0_1px_2px_rgba(18,35,50,0.05)]
  "
      >

        <table
          className={`
    w-full
    table-fixed
    border-collapse
    text-left
    text-[0.95rem]
    ${table.caption === "Material issues identified"
              ? "min-w-[1100px]"
              : table.columns.length >= 5
                ? "min-w-[900px]"
                : "min-w-[36rem]"
            }
  `}
        >

          {/* =================================================
              FIXED COLUMN WIDTHS

              IMPORTANT:
              Header and body now use EXACTLY
              the same column widths.
              ================================================= */}

          <colgroup>
            {table.columns.map((col, index) => (
              <col
                key={col.key}
                style={{
                  width: getColumnWidth(table, index),
                }}
              />
            ))}
          </colgroup>


          {table.caption ? (
            <caption className="sr-only">
              {table.caption}
            </caption>
          ) : null}


          {/* =================================================
              HEADER
              ================================================= */}

          <thead className="sticky top-0 z-10">
            <tr className="bg-navy">
              {table.columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className="
    box-border
    px-4
    py-3
    text-left
    align-top
    text-[0.78rem]
    font-semibold
    uppercase
    tracking-wide
    text-white
    whitespace-normal
    break-words
    [overflow-wrap:anywhere]
  "
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>


          {/* =================================================
              BODY
              ================================================= */}

          <tbody>
            {displayRows.map((row, i) => (
              <tr
                key={i}
                className={`border-b border-border last:border-0 ${i % 2 === 1 ? "bg-surface-elevated/60" : "bg-surface"
                  } hover:bg-tint-blue`}
              >
                {table.columns.map((col) => {
                  const originalValue = row[col.key];

                  const editedValue =
                    editedRows[i]?.[col.key];

                  const rowKey =
                    typeof row["__rowId"] === "string"
                      ? row["__rowId"]
                      : typeof row["particulars"] === "string"
                        ? row["particulars"]
                        : typeof row["param"] === "string"
                          ? row["param"]
                          : typeof row["cat"] === "string"
                            ? row["cat"]
                            : typeof row["group"] === "string"
                              ? row["group"]
                              : String(i);

                  const savedValue =
                    disclosureId
                      ? data.tableResponses[
                      disclosureId
                      ]?.[`${rowKey}.${col.key}`]
                      : undefined;

                  const raw =
                    editedValue ??
                    savedValue ??
                    originalValue;

                  const value =
                    raw === null || raw === undefined
                      ? ""
                      : String(raw);

                  const pending = PENDING_TEXT.test(value);

                  const isNewRow = i >= table.rows.length;

                  const isEditable = isEditableColumn(
                    table,
                    table.columns.indexOf(col),
                    col.key,
                    isNewRow,
                  );

                  return (
                    <td
                      key={col.key}
                      className={`
    box-border
    min-w-0
    px-4
    py-2
    align-top
    text-left
    break-words
    ${col.numeric ? "tabular-nums" : ""}
  `}
                    >
                      {isEditable && !readOnly ? (
                        <EditableCell
                          value={value}
                          placeholder={
                            col.key === "programmes"
                              ? "Enter number"
                              : col.key === "topics"
                                ? "Enter topics / principles"
                                : col.key === "coverage"
                                  ? "Enter %"
                                  : col.key === "agency"
                                    ? "Enter agency"
                                    : col.key === "amount"
                                      ? "Enter amount"
                                      : col.key === "brief"
                                        ? "Enter case details"
                                        : col.key === "appeal"
                                          ? "Enter Yes / No"
                                          : col.key === "reused"
                                            ? "Enter MT"
                                            : col.key === "recycled"
                                              ? "Enter MT"
                                              : col.key === "disposed"
                                                ? "Enter MT"
                                                : col.key === "pct"
                                                  ? "Enter %"
                                                  : col.key === "product"
                                                    ? "Enter product / service"
                                                    : col.key === "nic"
                                                      ? "Enter NIC code"
                                                      : col.key === "name"
                                                        ? "Enter product / service"
                                                        : col.key === "turnover"
                                                          ? "Enter %"
                                                          : col.key === "boundary"
                                                            ? "Enter LCA boundary"
                                                            : col.key === "external"
                                                              ? "Enter Yes / No"
                                                              : col.key === "public"
                                                                ? "Enter Yes / No"
                                                                : col.key === "vulnerable"
                                                                  ? "Enter Yes / No"
                                                                  : col.key === "channels"
                                                                    ? "Enter communication channels"
                                                                    : col.key === "frequency"
                                                                      ? "Enter frequency"
                                                                      : col.key === "purpose"
                                                                        ? "Enter purpose and scope"
                                                                        : col.key === "total"
                                                                          ? "Enter total"
                                                                          : col.key === "covered"
                                                                            ? "Enter number covered"
                                                                            : col.key === "equal"
                                                                              ? "Enter number"
                                                                              : col.key === "more"
                                                                                ? "Enter number"
                                                                                : col.key === "maleN"
                                                                                  ? "Enter number"
                                                                                  : col.key === "maleMed"
                                                                                    ? "Enter median remuneration"
                                                                                    : col.key === "femaleN"
                                                                                      ? "Enter number"
                                                                                      : col.key === "femaleMed"
                                                                                        ? "Enter median remuneration"
                                                                                        : col.key === "current"
                                                                                          ? "Enter current year"
                                                                                          : col.key === "previous"
                                                                                            ? "Enter previous year"
                                                                                            : table.caption ===
                                                                                              "Business activities" &&
                                                                                              col.key ===
                                                                                              "share"
                                                                                              ? "Enter %"
                                                                                              : table.caption ===
                                                                                                "Product families proposed for validation" &&
                                                                                                col.key ===
                                                                                                "share"
                                                                                                ? "Enter %"
                                                                                                : "Enter response"
                          }
                          onChange={(newValue) => {
                            setEditedRows((current) => ({
                              ...current,
                              [i]: {
                                ...current[i],
                                [col.key]: newValue,
                              },
                            }));

                            if (disclosureId) {
                              const rowKey =
                                typeof row["particulars"] === "string"
                                  ? row["particulars"]
                                  : typeof row["param"] === "string"
                                    ? row["param"]
                                    : typeof row["cat"] === "string"
                                      ? row["cat"]
                                      : typeof row["group"] === "string"
                                        ? row["group"]
                                        : String(i);

                              setTableResponse(
                                disclosureId,
                                `${rowKey}.${col.key}`,
                                newValue,
                              );
                              if (isNewRow) {
                                const currentRows =
                                  data.tableRows[disclosureId] ?? [];

                                const currentRow =
                                  currentRows.find(
                                    (item) =>
                                      item["__rowId"] === row["__rowId"],
                                  ) ?? {
                                    ...row,
                                    __rowId: row["__rowId"],
                                  };

                                const updatedRow = {
                                  ...currentRow,
                                  [col.key]: newValue,
                                };

                                const updatedRows =
                                  currentRows.some(
                                    (item) =>
                                      item["__rowId"] === row["__rowId"],
                                  )
                                    ? currentRows.map((item) =>
                                      item["__rowId"] === row["__rowId"]
                                        ? updatedRow
                                        : item,
                                    )
                                    : [
                                      ...currentRows,
                                      updatedRow,
                                    ];

                                setTableRows(
                                  disclosureId,
                                  updatedRows as TableRow[],
                                );
                              }
                            }
                          }
                          }
                        />
                      ) : (
                        <span
                          className="
                  block
                  w-full
                  whitespace-pre-wrap
                  break-words
                  text-left
                  [overflow-wrap:anywhere]
                "
                        >
                          {value || "—"}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>

        </table>

      </div>


      {/* =====================================================
          MOBILE NOTE
          ===================================================== */}

      <p
        className="
          no-print
          mt-2
          text-xs
          text-muted-foreground
          sm:hidden
        "
      >
        Scroll the table horizontally to see all
        columns.
      </p>


      {/* =====================================================
          FOOTNOTES
          ===================================================== */}

      {table.footnotes?.length ? (

        <ul
          className="
            mt-3
            space-y-1
            text-xs
            leading-relaxed
            text-muted-foreground
          "
        >

          {table.footnotes.map(
            (note, index) => (
              <li key={index}>
                {note}
              </li>
            ),
          )}

        </ul>

      ) : null}

    </figure>
  );
}