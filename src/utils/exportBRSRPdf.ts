// import { jsPDF } from "jspdf";
// import autoTable from "jspdf-autotable";

// import { loadEvidenceFiles } from "@/lib/brsrFirestore";
// import type { Disclosure, DisclosureTable } from "@/data/types";
// import { matrixQuestions } from "@/data/managementProcess";
// import { PRINCIPLES } from "@/data/report";

// // Based on the existing exporter structure and evidence implementation:
// // :chatgpt-content-reference{index="0"}

// type BRSRData = {
//   responses: Record<string, string>;
//   tableResponses: Record<string, Record<string, string>>;
//   matrixResponses: Record<string, string>;
//   customResponses: Record<string, Record<string, string>>;
//   tableRows: Record<
//     string,
//     Array<
//       Record<string, string | number | null> & {
//         __rowId?: string;
//       }
//     >
//   >;
// };

// type ExportBRSRPdfOptions = {
//   disclosures: Disclosure[];
//   data: BRSRData;
//   tenantId: string;
//   reportId: string;
//   contextLabel?: string;
//   companyName?: string;
//   reportingPeriod?: string;
// };

// type SavePickerWindow = Window & {
//   showSaveFilePicker?: (options?: {
//     suggestedName?: string;
//     types?: Array<{
//       description?: string;
//       accept: Record<string, string[]>;
//     }>;
//   }) => Promise<{
//     createWritable: () => Promise<{
//       write: (data: Blob) => Promise<void>;
//       close: () => Promise<void>;
//     }>;
//   }>;
// };

// const PAGE_WIDTH = 210;
// const PAGE_HEIGHT = 297;

// const MARGIN_LEFT = 15;
// const MARGIN_RIGHT = 15;
// const MARGIN_TOP = 20;
// const MARGIN_BOTTOM = 20;

// const CONTENT_WIDTH =
//   PAGE_WIDTH - MARGIN_LEFT - MARGIN_RIGHT;

// function cleanText(value: unknown): string {
//   return value === null || value === undefined
//     ? ""
//     : String(value).trim();
// }

// function sanitizeFileName(value: string): string {
//   return value
//     .trim()
//     .replace(/[<>:"/\\|?*]+/g, "_")
//     .replace(/\s+/g, " ");
// }

// function getPdfTimestamp(): string {
//   const now = new Date();

//   const pad = (value: number) =>
//     String(value).padStart(2, "0");

//   return (
//     `${now.getFullYear()}-` +
//     `${pad(now.getMonth() + 1)}-` +
//     `${pad(now.getDate())}_` +
//     `${pad(now.getHours())}-` +
//     `${pad(now.getMinutes())}-` +
//     `${pad(now.getSeconds())}`
//   );
// }

// function getPdfTimestampLabel(): string {
//   return new Date().toLocaleString(undefined, {
//     day: "2-digit",
//     month: "long",
//     year: "numeric",
//     hour: "2-digit",
//     minute: "2-digit",
//     second: "2-digit",
//   });
// }

// function addPageIfNeeded(
//   doc: jsPDF,
//   currentY: number,
//   requiredHeight = 20,
// ): number {
//   if (
//     currentY + requiredHeight >
//     PAGE_HEIGHT - MARGIN_BOTTOM
//   ) {
//     doc.addPage();
//     return MARGIN_TOP;
//   }

//   return currentY;
// }

// function getLastTableY(
//   doc: jsPDF,
//   fallback: number,
// ): number {
//   return (
//     (
//       doc as jsPDF & {
//         lastAutoTable?: {
//           finalY: number;
//         };
//       }
//     ).lastAutoTable?.finalY ?? fallback
//   );
// }

// function addFooter(
//   doc: jsPDF,
//   generatedAt: string,
// ): void {
//   const pageCount = doc.getNumberOfPages();

//   for (
//     let page = 1;
//     page <= pageCount;
//     page++
//   ) {
//     doc.setPage(page);

//     doc.setFont("helvetica", "normal");
//     doc.setFontSize(7.5);
//     doc.setTextColor(100, 100, 100);

//     doc.text(
//       "Report generated using OmneVu.com platform",
//       MARGIN_LEFT,
//       PAGE_HEIGHT - 9,
//     );

//     doc.text(
//       `Report generated on ${generatedAt}`,
//       PAGE_WIDTH / 2,
//       PAGE_HEIGHT - 9,
//       {
//         align: "center",
//       },
//     );

//     doc.text(
//       `Page ${page} of ${pageCount}`,
//       PAGE_WIDTH - MARGIN_RIGHT,
//       PAGE_HEIGHT - 9,
//       {
//         align: "right",
//       },
//     );
//   }
// }

// function addTextBlock(
//   doc: jsPDF,
//   label: string,
//   value: string,
//   startY: number,
// ): number {
//   if (!value.trim()) {
//     return startY;
//   }

//   let y = addPageIfNeeded(
//     doc,
//     startY,
//     18,
//   );

//   doc.setFont("helvetica", "bold");
//   doc.setFontSize(9);
//   doc.setTextColor(70, 70, 70);

//   doc.text(
//     label,
//     MARGIN_LEFT,
//     y,
//   );

//   y += 5;

//   doc.setFont("helvetica", "normal");
//   doc.setFontSize(9);
//   doc.setTextColor(30, 30, 30);

//   const lines = doc.splitTextToSize(
//     value,
//     CONTENT_WIDTH,
//   );

//   for (const line of lines) {
//     y = addPageIfNeeded(
//       doc,
//       y,
//       5,
//     );

//     doc.text(
//       line,
//       MARGIN_LEFT,
//       y,
//     );

//     y += 4.5;
//   }

//   return y + 4;
// }

// function addSectionHeading(
//   doc: jsPDF,
//   number: string,
//   title: string,
//   startY: number,
// ): number {
//   let y = addPageIfNeeded(
//     doc,
//     startY,
//     25,
//   );

//   doc.setFont("helvetica", "bold");
//   doc.setFontSize(16);
//   doc.setTextColor(25, 45, 65);

//   doc.text(
//     `${number} — ${title}`,
//     MARGIN_LEFT,
//     y,
//   );

//   y += 8;

//   doc.setDrawColor(25, 45, 65);
//   doc.setLineWidth(0.5);

//   doc.line(
//     MARGIN_LEFT,
//     y,
//     PAGE_WIDTH - MARGIN_RIGHT,
//     y,
//   );

//   return y + 8;
// }

// function addSubsectionHeading(
//   doc: jsPDF,
//   number: string,
//   title: string,
//   startY: number,
// ): number {
//   let y = addPageIfNeeded(
//     doc,
//     startY,
//     18,
//   );

//   doc.setFont("helvetica", "bold");
//   doc.setFontSize(12);
//   doc.setTextColor(45, 55, 65);

//   doc.text(
//     `${number}  ${title}`,
//     MARGIN_LEFT,
//     y,
//   );

//   return y + 7;
// }

// function addPrincipleHeading(
//   doc: jsPDF,
//   principleNumber: number,
//   title: string,
//   startY: number,
// ): number {
//   let y = addPageIfNeeded(
//     doc,
//     startY,
//     30,
//   );

//   doc.setFont("helvetica", "bold");
//   doc.setFontSize(15);
//   doc.setTextColor(25, 45, 65);

//   doc.text(
//     `PRINCIPLE ${principleNumber}`,
//     MARGIN_LEFT,
//     y,
//   );

//   y += 6;

//   doc.setFont("helvetica", "normal");
//   doc.setFontSize(10);
//   doc.setTextColor(80, 80, 80);

//   const titleLines = doc.splitTextToSize(
//     title,
//     CONTENT_WIDTH,
//   );

//   for (const line of titleLines) {
//     y = addPageIfNeeded(
//       doc,
//       y,
//       5,
//     );

//     doc.text(
//       line,
//       MARGIN_LEFT,
//       y,
//     );

//     y += 4.5;
//   }

//   return y + 5;
// }

// function addIndicatorHeading(
//   doc: jsPDF,
//   title: string,
//   startY: number,
// ): number {
//   let y = addPageIfNeeded(
//     doc,
//     startY,
//     18,
//   );

//   doc.setFont("helvetica", "bold");
//   doc.setFontSize(11);
//   doc.setTextColor(55, 65, 75);

//   doc.text(
//     title,
//     MARGIN_LEFT,
//     y,
//   );

//   return y + 6;
// }

// function addEntityInformation(
//   doc: jsPDF,
//   data: BRSRData,
//   companyName: string,
//   reportingPeriod: string,
//   startY: number,
// ): number {
//   const entityDetails =
//     data.tableResponses["A-I-1"] ?? {};

//   const getEntityValue = (
//     particular: string,
//     fallback: string,
//   ) => {
//     return (
//       entityDetails[
//         `${particular}.response`
//       ] || fallback
//     );
//   };

//   const rows = [
//     [
//       "Reporting Entity",
//       getEntityValue(
//         "Name of the entity",
//         "Not supplied",
//       ),
//     ],
//     [
//       "Organization / Customer",
//       companyName || "Not supplied",
//     ],
//     [
//       "Registered Office",
//       getEntityValue(
//         "Registered office address",
//         "Not supplied",
//       ),
//     ],
//     [
//       "Contact",
//       getEntityValue(
//         "E-mail",
//         "Not supplied",
//       ),
//     ],
//     [
//       "Reporting Period",
//       getEntityValue(
//         "Financial year for which reporting is being done",
//         reportingPeriod || "Not supplied",
//       ),
//     ],
//     [
//       "Reporting Basis",
//       "BRSR-aligned voluntary disclosure",
//     ],
//     [
//       "Reporting Boundary",
//       getEntityValue(
//         "Reporting boundary (standalone or consolidated)",
//         "Not supplied",
//       ),
//     ],
//     [
//       "Independent Assurance",
//       getEntityValue(
//         "Name of assessment or assurance provider",
//         "Not supplied",
//       ),
//     ],
//   ];

//   let y = addPageIfNeeded(
//     doc,
//     startY,
//     35,
//   );

//   doc.setFont("helvetica", "bold");
//   doc.setFontSize(14);
//   doc.setTextColor(25, 45, 65);

//   doc.text(
//     "Entity and Report Information",
//     MARGIN_LEFT,
//     y,
//   );

//   y += 7;

//   autoTable(doc, {
//     startY: y,
//     body: rows,

//     margin: {
//       left: MARGIN_LEFT,
//       right: MARGIN_RIGHT,
//     },

//     tableWidth: CONTENT_WIDTH,
//     theme: "grid",

//     styles: {
//       font: "helvetica",
//       fontSize: 8,
//       cellPadding: 3,
//       overflow: "linebreak",
//       valign: "top",

//       textColor: [
//         30,
//         30,
//         30,
//       ],

//       lineColor: [
//         190,
//         190,
//         190,
//       ],

//       lineWidth: 0.1,
//     },

//     columnStyles: {
//       0: {
//         fontStyle: "bold",
//         cellWidth: 55,
//       },

//       1: {
//         cellWidth:
//           CONTENT_WIDTH - 55,
//       },
//     },

//     alternateRowStyles: {
//       fillColor: [
//         248,
//         249,
//         250,
//       ],
//     },
//   });

//   return (
//     getLastTableY(
//       doc,
//       y,
//     ) + 12
//   );
// }

// function getRowKey(
//   row: Record<
//     string,
//     string | number | null
//   > & {
//     __rowId?: string;
//   },
//   index: number,
// ): string {
//   if (
//     typeof row.__rowId ===
//     "string"
//   ) {
//     return row.__rowId;
//   }

//   const possibleKeys = [
//     "particulars",
//     "param",
//     "cat",
//     "group",
//   ];

//   for (const key of possibleKeys) {
//     if (
//       typeof row[key] ===
//       "string"
//     ) {
//       return row[key] as string;
//     }
//   }

//   return String(index);
// }

// function addDisclosureTable(
//   doc: jsPDF,
//   table: DisclosureTable,
//   disclosureId: string,
//   data: BRSRData,
//   startY: number,
// ): number {
//   const persistedRows =
//     data.tableRows[
//       disclosureId
//     ] ?? [];

//   const baseRows =
//     table.rows ?? [];

//   const rows =
//     baseRows.length > 0
//       ? [
//           ...baseRows,
//           ...persistedRows,
//         ]
//       : persistedRows;

//   const savedResponses =
//     data.tableResponses[
//       disclosureId
//     ] ?? {};

//   const body = rows.map(
//     (
//       row,
//       rowIndex,
//     ) => {
//       const typedRow =
//         row as Record<
//           string,
//           string | number | null
//         > & {
//           __rowId?: string;
//         };

//       const rowKey =
//         getRowKey(
//           typedRow,
//           rowIndex,
//         );

//       return table.columns.map(
//         (column) => {
//           const savedValue =
//             savedResponses[
//               `${rowKey}.${column.key}`
//             ];

//           const originalValue =
//             typedRow[
//               column.key
//             ];

//           return (
//             cleanText(
//               savedValue ??
//                 originalValue,
//             ) || "—"
//           );
//         },
//       );
//     },
//   );

//   let y = addPageIfNeeded(
//     doc,
//     startY,
//     25,
//   );

//   if (table.caption) {
//     doc.setFont(
//       "helvetica",
//       "bold",
//     );

//     doc.setFontSize(9);
//     doc.setTextColor(30, 30, 30);

//     doc.text(
//       cleanText(
//         table.caption,
//       ),
//       MARGIN_LEFT,
//       y,
//     );

//     y += 5;
//   }

//   autoTable(doc, {
//     startY: y,

//     head: [
//       table.columns.map(
//         (column) =>
//           cleanText(
//             column.label,
//           ),
//       ),
//     ],

//     body,

//     margin: {
//       left: MARGIN_LEFT,
//       right: MARGIN_RIGHT,
//     },

//     tableWidth: CONTENT_WIDTH,
//     theme: "grid",

//     styles: {
//       font: "helvetica",
//       fontSize: 7,
//       cellPadding: 2,
//       overflow: "linebreak",
//       valign: "top",

//       textColor: [
//         30,
//         30,
//         30,
//       ],

//       lineColor: [
//         190,
//         190,
//         190,
//       ],

//       lineWidth: 0.1,
//     },

//     headStyles: {
//       font: "helvetica",
//       fontStyle: "bold",
//       fontSize: 7,

//       textColor: [
//         255,
//         255,
//         255,
//       ],

//       fillColor: [
//         25,
//         45,
//         65,
//       ],

//       valign: "top",
//     },

//     alternateRowStyles: {
//       fillColor: [
//         248,
//         249,
//         250,
//       ],
//     },
//   });

//   let finalY =
//     getLastTableY(
//       doc,
//       y,
//     ) + 6;

//   for (
//     const note of
//       table.footnotes ?? []
//   ) {
//     doc.setFont(
//       "helvetica",
//       "italic",
//     );

//     doc.setFontSize(7);
//     doc.setTextColor(90, 90, 90);

//     const lines =
//       doc.splitTextToSize(
//         cleanText(note),
//         CONTENT_WIDTH,
//       );

//     for (const line of lines) {
//       finalY =
//         addPageIfNeeded(
//           doc,
//           finalY,
//           4,
//         );

//       doc.text(
//         line,
//         MARGIN_LEFT,
//         finalY,
//       );

//       finalY += 3.5;
//     }

//     finalY += 3;
//   }

//   return finalY;
// }

// function addPolicyData(
//   doc: jsPDF,
//   disclosureId: string,
//   data: BRSRData,
//   startY: number,
// ): number {
//   const policy =
//     data.customResponses[
//       disclosureId
//     ];

//   if (!policy) {
//     return startY;
//   }

//   const rows = [
//     [
//       "Policy / Framework Name",
//       policy["policyName"] ?? "",
//     ],
//     [
//       "Approval Authority",
//       policy["approvalAuthority"] ?? "",
//     ],
//     [
//       "Approval Date",
//       policy["approvalDate"] ?? "",
//     ],
//     [
//       "Scope",
//       policy["scope"] ?? "",
//     ],
//     [
//       "Review Cadence",
//       policy["reviewCadence"] ?? "",
//     ],
//     [
//       "Publication / Web Link",
//       policy["webLink"] ?? "",
//     ],
//   ].filter(
//     (row) => cleanText(row[1]),
//   );

//   if (!rows.length) {
//     return startY;
//   }

//   const y = addPageIfNeeded(
//     doc,
//     startY,
//     20,
//   );

//   autoTable(doc, {
//     startY: y,
//     body: rows,

//     margin: {
//       left: MARGIN_LEFT,
//       right: MARGIN_RIGHT,
//     },

//     tableWidth: CONTENT_WIDTH,
//     theme: "grid",

//     styles: {
//       font: "helvetica",
//       fontSize: 8,
//       cellPadding: 2.5,
//       overflow: "linebreak",
//       valign: "top",
//     },

//     columnStyles: {
//       0: {
//         fontStyle: "bold",
//         cellWidth: 55,
//       },

//       1: {
//         cellWidth:
//           CONTENT_WIDTH - 55,
//       },
//     },

//     alternateRowStyles: {
//       fillColor: [
//         248,
//         249,
//         250,
//       ],
//     },
//   });

//   return (
//     getLastTableY(
//       doc,
//       y,
//     ) + 6
//   );
// }

// /* ============================================================
//    PAGE / GROUP MANAGEMENT
//    ============================================================ */

// function isPageStart(
//   y: number,
// ): boolean {
//   return y <= MARGIN_TOP + 3;
// }

// function prepareGroupStart(
//   doc: jsPDF,
//   currentY: number,
//   estimatedHeight = 45,
// ): number {
//   const availableHeight =
//     PAGE_HEIGHT -
//     MARGIN_BOTTOM -
//     currentY;

//   if (isPageStart(currentY)) {
//     return currentY;
//   }

//   /*
//    * If the group fits on the current page,
//    * keep it here.
//    *
//    * This allows multiple small groups to share
//    * the same page.
//    */
//   if (availableHeight >= estimatedHeight) {
//     return currentY;
//   }

//   /*
//    * If the group doesn't reasonably fit,
//    * move the entire group to the next page.
//    */
//   doc.addPage();

//   return MARGIN_TOP;
// }

// function prepareSectionStart(
//   doc: jsPDF,
//   currentY: number,
//   estimatedHeight = 55,
// ): number {
//   return prepareGroupStart(
//     doc,
//     currentY,
//     estimatedHeight,
//   );
// }

// /* ============================================================
//    EVIDENCE
//    ============================================================ */

// async function addEvidence(
//   doc: jsPDF,
//   disclosure: Disclosure,
//   tenantId: string,
//   reportId: string,
//   startY: number,
// ): Promise<number> {
//   const evidence =
//     await loadEvidenceFiles(
//       tenantId,
//       reportId,
//       disclosure.id,
//     );

//   const evidenceRows =
//     evidence
//       .filter(
//         (item) =>
//           cleanText(
//             item.fileName,
//           ),
//       )
//       .map((item) => {
//         const fileSize =
//           item.fileSize !==
//             undefined &&
//           item.fileSize !== null
//             ? `${(
//                 Number(
//                   item.fileSize,
//                 ) /
//                 (1024 * 1024)
//               ).toFixed(2)} MB`
//             : "—";

//         return {
//           fileName:
//             cleanText(
//               item.fileName,
//             ),

//           fileSize,

//           downloadUrl:
//             cleanText(
//               item.downloadUrl,
//             ),
//         };
//       });

//   if (!evidenceRows.length) {
//     return startY;
//   }

//   let y =
//     prepareGroupStart(
//       doc,
//       startY,
//       30,
//     );

//   doc.setFont(
//     "helvetica",
//     "bold",
//   );

//   doc.setFontSize(9.5);
//   doc.setTextColor(
//     45,
//     55,
//     65,
//   );

//   doc.text(
//     "Evidence",
//     MARGIN_LEFT,
//     y,
//   );

//   y += 5;

//   autoTable(doc, {
//     startY: y,

//     head: [
//       [
//         "Evidence File",
//         "Size",
//         "Reference",
//       ],
//     ],

//     body: evidenceRows.map(
//       (item) => [
//         item.fileName,
//         item.fileSize,
//         item.downloadUrl
//           ? "Open evidence"
//           : "Available",
//       ],
//     ),

//     margin: {
//       left: MARGIN_LEFT,
//       right: MARGIN_RIGHT,
//     },

//     tableWidth:
//       CONTENT_WIDTH,

//     theme: "grid",

//     styles: {
//       font: "helvetica",
//       fontSize: 8,
//       cellPadding: 3,
//       overflow: "linebreak",
//       valign: "middle",

//       textColor: [
//         35,
//         35,
//         35,
//       ],

//       lineColor: [
//         200,
//         205,
//         210,
//       ],

//       lineWidth: 0.1,
//     },

//     headStyles: {
//       font: "helvetica",
//       fontStyle: "bold",
//       fontSize: 8,

//       textColor: [
//         255,
//         255,
//         255,
//       ],

//       fillColor: [
//         45,
//         65,
//         85,
//       ],

//       halign: "left",
//       valign: "middle",
//     },

//     columnStyles: {
//       0: {
//         cellWidth:
//           CONTENT_WIDTH * 0.58,
//       },

//       1: {
//         cellWidth:
//           CONTENT_WIDTH * 0.17,

//         halign: "center",
//       },

//       2: {
//         cellWidth:
//           CONTENT_WIDTH * 0.25,

//         halign: "center",

//         textColor: [
//           30,
//           90,
//           150,
//         ],
//       },
//     },

//     alternateRowStyles: {
//       fillColor: [
//         248,
//         249,
//         250,
//       ],
//     },

//     didDrawCell: (
//       hookData,
//     ) => {
//       if (
//         hookData.section ===
//           "body" &&
//         hookData.column.index ===
//           2
//       ) {
//         const item =
//           evidenceRows[
//             hookData.row.index
//           ];

//         if (
//           item?.downloadUrl
//         ) {
//           doc.link(
//             hookData.cell.x,
//             hookData.cell.y,
//             hookData.cell.width,
//             hookData.cell.height,
//             {
//               url:
//                 item.downloadUrl,
//             },
//           );
//         }
//       }
//     },
//   });

//   return (
//     getLastTableY(
//       doc,
//       y,
//     ) + 8
//   );
// }

// /* ============================================================
//    B.1 – B.6 MATRIX
//    ============================================================ */

// function addMatrixTable(
//   doc: jsPDF,
//   data: BRSRData,
//   startY: number,
// ): number {
//   let y =
//     prepareSectionStart(
//       doc,
//       startY,
//       75,
//     );

//   doc.setFont(
//     "helvetica",
//     "bold",
//   );

//   doc.setFontSize(13);
//   doc.setTextColor(
//     25,
//     45,
//     65,
//   );

//   doc.text(
//     "SECTION B — Management and Process Disclosures",
//     MARGIN_LEFT,
//     y,
//   );

//   y += 7;

//   doc.setFontSize(10);
//   doc.setTextColor(
//     50,
//     50,
//     50,
//   );

//   doc.text(
//     "B.1 – B.6 Policy and Management Process Matrix",
//     MARGIN_LEFT,
//     y,
//   );

//   y += 5;

//   const head = [
//     [
//       "Disclosure",

//       ...PRINCIPLES.map(
//         (principle) =>
//           `P${principle.number}`,
//       ),
//     ],
//   ];

//   const body =
//     matrixQuestions.map(
//       (question) => [
//         `${question.number}\n${question.shortLabel}\n${question.question}`,

//         ...PRINCIPLES.map(
//           (principle) => {
//             const cellKey =
//               `${question.id}-P${principle.number}`;

//             return (
//               cleanText(
//                 data.matrixResponses[
//                   cellKey
//                 ],
//               ) ||
//               "Not supplied"
//             );
//           },
//         ),
//       ],
//     );

//   autoTable(doc, {
//     startY: y,

//     head,
//     body,

//     margin: {
//       left: MARGIN_LEFT,
//       right: MARGIN_RIGHT,
//     },

//     tableWidth:
//       CONTENT_WIDTH,

//     theme: "grid",

//     styles: {
//       font: "helvetica",
//       fontSize: 6.5,
//       cellPadding: 2,
//       overflow: "linebreak",
//       valign: "top",

//       textColor: [
//         30,
//         30,
//         30,
//       ],

//       lineColor: [
//         190,
//         190,
//         190,
//       ],

//       lineWidth: 0.1,
//     },

//     headStyles: {
//       font: "helvetica",
//       fontStyle: "bold",
//       fontSize: 7,

//       textColor: [
//         255,
//         255,
//         255,
//       ],

//       fillColor: [
//         8,
//         32,
//         51,
//       ],

//       halign: "center",
//       valign: "middle",
//     },

//     columnStyles: {
//       0: {
//         cellWidth: 65,
//       },
//     },

//     didParseCell: (
//       hookData,
//     ) => {
//       if (
//         hookData.section ===
//           "body" &&
//         hookData.column.index >
//           0
//       ) {
//         hookData.cell.styles.halign =
//           "center";
//       }
//     },
//   });

//   return (
//     getLastTableY(
//       doc,
//       y,
//     ) + 12
//   );
// }

// /* ============================================================
//    DISCLOSURE
//    ============================================================ */

// async function addDisclosure(
//   doc: jsPDF,
//   disclosure: Disclosure,
//   data: BRSRData,
//   tenantId: string,
//   reportId: string,
//   startY: number,
// ): Promise<number> {
//   let estimatedHeight = 45;

//   if (disclosure.question) {
//     estimatedHeight += 15;
//   }

//   if (disclosure.narrative) {
//     estimatedHeight += 15;
//   }

//   if (
//     data.responses[
//       disclosure.id
//     ]?.trim()
//   ) {
//     estimatedHeight += 15;
//   }

//   if (
//     disclosure.tables?.length ||
//     disclosure.table
//   ) {
//     estimatedHeight += 45;
//   }

//   if (
//     data.customResponses[
//       disclosure.id
//     ]
//   ) {
//     estimatedHeight += 30;
//   }

//   const maxUsableHeight =
//     PAGE_HEIGHT -
//     MARGIN_TOP -
//     MARGIN_BOTTOM;

//   let y =
//     prepareGroupStart(
//       doc,
//       startY,
//       Math.min(
//         estimatedHeight,
//         maxUsableHeight,
//       ),
//     );

//   doc.setFont(
//     "helvetica",
//     "bold",
//   );

//   doc.setFontSize(8);
//   doc.setTextColor(
//     30,
//     80,
//     130,
//   );

//   if (disclosure.number) {
//     doc.text(
//       cleanText(
//         disclosure.number,
//       ),
//       MARGIN_LEFT,
//       y,
//     );
//   }

//   y += 5;

//   doc.setFont(
//     "helvetica",
//     "bold",
//   );

//   doc.setFontSize(11);
//   doc.setTextColor(
//     25,
//     25,
//     25,
//   );

//   const titleLines =
//     doc.splitTextToSize(
//       cleanText(
//         disclosure.title,
//       ),
//       CONTENT_WIDTH,
//     );

//   for (
//     const line of titleLines
//   ) {
//     y =
//       addPageIfNeeded(
//         doc,
//         y,
//         6,
//       );

//     doc.text(
//       line,
//       MARGIN_LEFT,
//       y,
//     );

//     y += 5;
//   }

//   y += 2;

//   y = addTextBlock(
//     doc,
//     "Question",
//     cleanText(
//       disclosure.question,
//     ),
//     y,
//   );

//   if (
//     disclosure.applicabilityReason
//   ) {
//     y = addTextBlock(
//       doc,
//       "Applicability note",
//       cleanText(
//         disclosure.applicabilityReason,
//       ),
//       y,
//     );
//   }

//   if (
//     disclosure.narrative
//   ) {
//     y = addTextBlock(
//       doc,
//       "Narrative",
//       cleanText(
//         disclosure.narrative,
//       ),
//       y,
//     );
//   }

//   const response =
//     data.responses[
//       disclosure.id
//     ];

//   if (
//     response?.trim()
//   ) {
//     y = addTextBlock(
//       doc,
//       "Company Response",
//       response,
//       y,
//     );
//   }

//   if (
//     disclosure.responseType ===
//     "policy"
//   ) {
//     y = addPolicyData(
//       doc,
//       disclosure.id,
//       data,
//       y,
//     );
//   }

//   const tables =
//     disclosure.tables ??
//     (
//       disclosure.table
//         ? [
//             disclosure.table,
//           ]
//         : []
//     );

//   for (
//     const table of tables
//   ) {
//     y =
//       addDisclosureTable(
//         doc,
//         table,
//         disclosure.id,
//         data,
//         y,
//       );
//   }

//   y =
//     await addEvidence(
//       doc,
//       disclosure,
//       tenantId,
//       reportId,
//       y,
//     );

//   return y + 8;
// }

// /* ============================================================
//    MAIN PDF EXPORT
//    ============================================================ */

// export async function exportBRSRPdf({
//   disclosures,
//   data,
//   tenantId,
//   reportId,
//   contextLabel = "",
//   companyName = "",
//   reportingPeriod = "",
// }: ExportBRSRPdfOptions): Promise<void> {
//   const organizationName =
//     sanitizeFileName(
//       companyName ||
//         "Organization",
//     );

//   const timestamp =
//     getPdfTimestamp();

//   const generatedAt =
//     getPdfTimestampLabel();

//   const fileName =
//     `${organizationName}_BRSR-Report_${timestamp}.pdf`;

//   const picker =
//     window as SavePickerWindow;

//   let fileHandle:
//     | Awaited<
//         ReturnType<
//           NonNullable<
//             SavePickerWindow[
//               "showSaveFilePicker"
//             ]
//           >
//         >
//       >
//     | undefined;

//   /*
//    * Open Save As before PDF generation so the browser
//    * keeps the user-activation permission.
//    */
//   if (
//     picker.showSaveFilePicker
//   ) {
//     try {
//       fileHandle =
//         await picker.showSaveFilePicker(
//           {
//             suggestedName:
//               fileName,

//             types: [
//               {
//                 description:
//                   "PDF Document",

//                 accept: {
//                   "application/pdf":
//                     [".pdf"],
//                 },
//               },
//             ],
//           },
//         );
//     } catch (error) {
//       if (
//         error instanceof
//           DOMException &&
//         error.name ===
//           "AbortError"
//       ) {
//         return;
//       }

//       console.error(
//         "Failed to open Save As dialog:",
//         error,
//       );

//       return;
//     }
//   }

//   const doc =
//     new jsPDF(
//       "portrait",
//       "mm",
//       "a4",
//     );

//   doc.setFont(
//     "helvetica",
//     "bold",
//   );

//   doc.setFontSize(20);

//   doc.setTextColor(
//     25,
//     45,
//     65,
//   );

//   doc.text(
//     "Business Responsibility and Sustainability Report",
//     MARGIN_LEFT,
//     30,
//     {
//       maxWidth:
//         CONTENT_WIDTH,
//     },
//   );

//   let y = 50;

//   if (companyName) {
//     doc.setFontSize(12);

//     doc.setTextColor(
//       50,
//       50,
//       50,
//     );

//     doc.text(
//       companyName,
//       MARGIN_LEFT,
//       y,
//     );

//     y += 7;
//   }

//   if (reportingPeriod) {
//     doc.setFontSize(10);

//     doc.text(
//       `Reporting Period: ${reportingPeriod}`,
//       MARGIN_LEFT,
//       y,
//     );

//     y += 7;
//   }

//   doc.setFontSize(9);

//   doc.setTextColor(
//     90,
//     90,
//     90,
//   );

//   doc.text(
//     `Report generated on ${generatedAt}`,
//     MARGIN_LEFT,
//     y,
//   );

//   y += 7;

//   if (contextLabel) {
//     doc.text(
//       `Context: ${contextLabel}`,
//       MARGIN_LEFT,
//       y,
//     );

//     y += 10;
//   }

//   /*
//    * Entity information stays at the beginning of the report.
//    */
//   y =
//     addEntityInformation(
//       doc,
//       data,
//       companyName,
//       reportingPeriod,
//       y,
//     );

//   /*
//    * Identify the main sections.
//    */
//   const governanceStartIndex =
//     disclosures.findIndex(
//       (disclosure) =>
//         cleanText(
//           disclosure.number,
//         ) === "B.7",
//     );

//   const principleStartIndex =
//     disclosures.findIndex(
//       (disclosure) =>
//         cleanText(
//           disclosure.number,
//         ).startsWith("P"),
//     );

//   const sectionADisclosures =
//     governanceStartIndex >= 0
//       ? disclosures.slice(
//           0,
//           governanceStartIndex,
//         )
//       : principleStartIndex >= 0
//         ? disclosures.slice(
//             0,
//             principleStartIndex,
//           )
//         : disclosures;

//   const sectionBGovernance =
//     governanceStartIndex >= 0
//       ? principleStartIndex >= 0
//         ? disclosures.slice(
//             governanceStartIndex,
//             principleStartIndex,
//           )
//         : disclosures.slice(
//             governanceStartIndex,
//           )
//       : [];

//   const sectionCPrinciples =
//     principleStartIndex >= 0
//       ? disclosures.slice(
//           principleStartIndex,
//         )
//       : [];

//   /*
//    * ==========================================================
//    * SECTION A— GENERAL DISCLOSURES
//    * ==========================================================
//    *
//    * Starts a new page only when the current page does not
//    * have enough room.
//    *
//    * Small groups can therefore share a page.
//    */
  
// if (sectionADisclosures.length > 0) {
//   doc.addPage();
//   y = MARGIN_TOP;

//   y = addSectionHeading(
//     doc,
//     "A",
//     "General Disclosures",
//     y,
//   );

//   for (const disclosure of sectionADisclosures) {
//     y = await addDisclosure(
//       doc,
//       disclosure,
//       data,
//       tenantId,
//       reportId,
//       y,
//     );
//   }
// }

//   /*
//    * ==========================================================
//    * B.1 – B.6
//    * ==========================================================
//    *
//    * This is kept as its own major section.
//    */
//   y =
//     addMatrixTable(
//       doc,
//       data,
//       y,
//     );

//   /*
//    * ==========================================================
//    * B.7 – B.12
//    * ==========================================================
//    */
//   if (
//     sectionBGovernance.length >
//     0
//   ) {
//     y =
//       prepareSectionStart(
//         doc,
//         y,
//         65,
//       );

//     y =
//       addSectionHeading(
//         doc,
//         "B",
//         "Management and Process Disclosures",
//         y,
//       );

//     for (
//       const disclosure of
//         sectionBGovernance
//     ) {
//       y =
//         await addDisclosure(
//           doc,
//           disclosure,
//           data,
//           tenantId,
//           reportId,
//           y,
//         );
//     }
//   }

//   /*
//    * ==========================================================
//    * PRINCIPLES P1 – P9
//    * ==========================================================
//    *
//    * Every new principle gets a proper principle heading.
//    *
//    * A principle starts on a new page only when there isn't
//    * enough space for its beginning. Small principle groups
//    * can therefore share the same page.
//    */
//   if (
//     sectionCPrinciples.length >
//     0
//   ) {
//     y =
//       prepareSectionStart(
//         doc,
//         y,
//         70,
//       );

//     let currentPrinciple:
//       number | null = null;

//     for (
//       const disclosure of
//         sectionCPrinciples
//     ) {
//       const match =
//         cleanText(
//           disclosure.number,
//         ).match(
//           /^P(\d+)/i,
//         );

//       const principleNumber =
//         match
//           ? Number(match[1])
//           : null;

//       if (
//         principleNumber !==
//           null &&
//         principleNumber !==
//           currentPrinciple
//       ) {
//         currentPrinciple =
//           principleNumber;

//         const principle =
//           PRINCIPLES.find(
//             (item) =>
//               item.number ===
//               principleNumber,
//           );

//         if (principle) {
//           y =
//             prepareSectionStart(
//               doc,
//               y,
//               65,
//             );

//           y =
//             addPrincipleHeading(
//               doc,
//               principle.number,
//               principle.title,
//               y,
//             );
//         }
//       }

//       y =
//         await addDisclosure(
//           doc,
//           disclosure,
//           data,
//           tenantId,
//           reportId,
//           y,
//         );
//     }
//   }

//   /*
//    * Footer is added after all pages have been generated.
//    */
//   addFooter(
//     doc,
//     generatedAt,
//   );

//   const pdfBlob =
//     doc.output("blob");

//   /*
//    * Native Save As.
//    */
//   if (fileHandle) {
//     try {
//       const writable =
//         await fileHandle.createWritable();

//       await writable.write(
//         pdfBlob,
//       );

//       await writable.close();

//       return;
//     } catch (error) {
//       console.error(
//         "Failed to save BRSR PDF:",
//         error,
//       );

//       return;
//     }
//   }

//   /*
//    * Fallback download for browsers that do not support
//    * showSaveFilePicker().
//    */
//   const url =
//     URL.createObjectURL(
//       pdfBlob,
//     );

//   const link =
//     document.createElement(
//       "a",
//     );

//   link.href = url;

//   link.download =
//     fileName;

//   document.body.appendChild(
//     link,
//   );

//   link.click();

//   document.body.removeChild(
//     link,
//   );

//   setTimeout(() => {
//     URL.revokeObjectURL(
//       url,
//     );
//   }, 10000);
// }


import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { loadEvidenceFiles } from "@/lib/brsrFirestore";
import type { Disclosure, DisclosureTable } from "@/data/types";
import { matrixQuestions } from "@/data/managementProcess";
import { PRINCIPLES } from "@/data/report";

type BRSRData = {
  responses: Record<string, string>;
  tableResponses: Record<string, Record<string, string>>;
  matrixResponses: Record<string, string>;
  customResponses: Record<string, Record<string, string>>;
  tableRows: Record<
    string,
    Array<Record<string, string | number | null> & { __rowId?: string }>
  >;
};

type ExportBRSRPdfOptions = {
  disclosures: Disclosure[];
  data: BRSRData;
  tenantId: string;
  reportId: string;
  contextLabel?: string;
  companyName?: string;
  reportingPeriod?: string;
};

type SavePickerWindow = Window & {
  showSaveFilePicker?: (options?: {
    suggestedName?: string;
    types?: Array<{
      description?: string;
      accept: Record<string, string[]>;
    }>;
  }) => Promise<{
    createWritable: () => Promise<{
      write: (data: Blob) => Promise<void>;
      close: () => Promise<void>;
    }>;
  }>;
};

const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;

const MARGIN_LEFT = 15;
const MARGIN_RIGHT = 15;
const MARGIN_TOP = 20;
const MARGIN_BOTTOM = 20;

const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_LEFT - MARGIN_RIGHT;
const CONTENT_BOTTOM = PAGE_HEIGHT - MARGIN_BOTTOM;

function cleanText(value: unknown): string {
  return value === null || value === undefined ? "" : String(value).trim();
}

function sanitizeFileName(value: string): string {
  return value
    .trim()
    .replace(/[<>:"/\\|?*]+/g, "_")
    .replace(/\s+/g, " ");
}

function getPdfTimestamp(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");

  return (
    `${now.getFullYear()}-` +
    `${pad(now.getMonth() + 1)}-` +
    `${pad(now.getDate())}_` +
    `${pad(now.getHours())}-` +
    `${pad(now.getMinutes())}-` +
    `${pad(now.getSeconds())}`
  );
}

function getPdfTimestampLabel(): string {
  return new Date().toLocaleString(undefined, {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function addPageIfNeeded(
  doc: jsPDF,
  currentY: number,
  requiredHeight = 20,
): number {
  if (currentY + requiredHeight > CONTENT_BOTTOM) {
    doc.addPage();
    return MARGIN_TOP;
  }

  return currentY;
}

function getLastTableY(doc: jsPDF, fallback: number): number {
  return (
    (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? fallback
  );
}

function isPageStart(y: number): boolean {
  return y <= MARGIN_TOP + 3;
}

/**
 * Keep small disclosure groups together when there is enough room.
 * If there is insufficient room, start the group on a new page.
 */
function prepareGroupStart(
  doc: jsPDF,
  currentY: number,
  estimatedHeight = 45,
): number {
  if (isPageStart(currentY)) {
    return currentY;
  }

  const availableHeight = CONTENT_BOTTOM - currentY;

  if (availableHeight >= estimatedHeight) {
    return currentY;
  }

  doc.addPage();
  return MARGIN_TOP;
}

function prepareSectionStart(
  doc: jsPDF,
  currentY: number,
  estimatedHeight = 55,
): number {
  return prepareGroupStart(doc, currentY, estimatedHeight);
}

function addFooter(doc: jsPDF, generatedAt: string): void {
  const pageCount = doc.getNumberOfPages();

  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(100, 100, 100);

    doc.text(
      "Report generated using OmneVu.com platform",
      MARGIN_LEFT,
      PAGE_HEIGHT - 9,
    );

    doc.text(
      `Report generated on ${generatedAt}`,
      PAGE_WIDTH / 2,
      PAGE_HEIGHT - 9,
      { align: "center" },
    );

    doc.text(
      `Page ${page} of ${pageCount}`,
      PAGE_WIDTH - MARGIN_RIGHT,
      PAGE_HEIGHT - 9,
      { align: "right" },
    );
  }
}

function addTextBlock(
  doc: jsPDF,
  label: string,
  value: string,
  startY: number,
): number {
  if (!value.trim()) {
    return startY;
  }

  let y = addPageIfNeeded(doc, startY, 18);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(70, 70, 70);
  doc.text(label, MARGIN_LEFT, y);

  y += 5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(30, 30, 30);

  const lines = doc.splitTextToSize(value, CONTENT_WIDTH);

  for (const line of lines) {
    y = addPageIfNeeded(doc, y, 5);
    doc.text(line, MARGIN_LEFT, y);
    y += 4.5;
  }

  return y + 4;
}

function addSectionHeading(
  doc: jsPDF,
  number: string,
  title: string,
  startY: number,
): number {
  const y = addPageIfNeeded(doc, startY, 25);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(25, 45, 65);
  doc.text(`${number} — ${title}`, MARGIN_LEFT, y);

  const lineY = y + 8;

  doc.setDrawColor(25, 45, 65);
  doc.setLineWidth(0.5);
  doc.line(MARGIN_LEFT, lineY, PAGE_WIDTH - MARGIN_RIGHT, lineY);

  return lineY + 8;
}

function addPrincipleHeading(
  doc: jsPDF,
  principleNumber: number,
  title: string,
  startY: number,
): number {
  let y = addPageIfNeeded(doc, startY, 30);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(25, 45, 65);
  doc.text(`PRINCIPLE ${principleNumber}`, MARGIN_LEFT, y);

  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);

  const titleLines = doc.splitTextToSize(title, CONTENT_WIDTH);

  for (const line of titleLines) {
    y = addPageIfNeeded(doc, y, 5);
    doc.text(line, MARGIN_LEFT, y);
    y += 4.5;
  }

  return y + 5;
}

function addEntityInformation(
  doc: jsPDF,
  data: BRSRData,
  companyName: string,
  reportingPeriod: string,
  startY: number,
): number {
  const entityDetails = data.tableResponses["A-I-1"] ?? {};

  const getEntityValue = (particular: string, fallback: string) =>
    entityDetails[`${particular}.response`] || fallback;

  const rows = [
    ["Reporting Entity", getEntityValue("Name of the entity", "Not supplied")],
    ["Organization / Customer", companyName || "Not supplied"],
    [
      "Registered Office",
      getEntityValue("Registered office address", "Not supplied"),
    ],
    ["Contact", getEntityValue("E-mail", "Not supplied")],
    [
      "Reporting Period",
      getEntityValue(
        "Financial year for which reporting is being done",
        reportingPeriod || "Not supplied",
      ),
    ],
    ["Reporting Basis", "BRSR-aligned voluntary disclosure"],
    [
      "Reporting Boundary",
      getEntityValue(
        "Reporting boundary (standalone or consolidated)",
        "Not supplied",
      ),
    ],
    [
      "Independent Assurance",
      getEntityValue(
        "Name of assessment or assurance provider",
        "Not supplied",
      ),
    ],
  ];

  const y = addPageIfNeeded(doc, startY, 35);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(25, 45, 65);
  doc.text("Entity and Report Information", MARGIN_LEFT, y);

  const tableY = y + 7;

  autoTable(doc, {
    startY: tableY,
    body: rows,
    margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT },
    tableWidth: CONTENT_WIDTH,
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 3,
      overflow: "linebreak",
      valign: "top",
      textColor: [30, 30, 30],
      lineColor: [190, 190, 190],
      lineWidth: 0.1,
    },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 55 },
      1: { cellWidth: CONTENT_WIDTH - 55 },
    },
    alternateRowStyles: { fillColor: [248, 249, 250] },
  });

  return getLastTableY(doc, tableY) + 12;
}

function getRowKey(
  row: Record<string, string | number | null> & { __rowId?: string },
  index: number,
): string {
  if (typeof row.__rowId === "string") {
    return row.__rowId;
  }

  for (const key of ["particulars", "param", "cat", "group"]) {
    if (typeof row[key] === "string") {
      return row[key] as string;
    }
  }

  return String(index);
}

function addDisclosureTable(
  doc: jsPDF,
  table: DisclosureTable,
  disclosureId: string,
  data: BRSRData,
  startY: number,
): number {
  const persistedRows = data.tableRows[disclosureId] ?? [];
  const baseRows = table.rows ?? [];
  const rows = baseRows.length > 0 ? [...baseRows, ...persistedRows] : persistedRows;
  const savedResponses = data.tableResponses[disclosureId] ?? {};

  const body = rows.map((row, rowIndex) => {
    const typedRow = row as Record<string, string | number | null> & {
      __rowId?: string;
    };

    const rowKey = getRowKey(typedRow, rowIndex);

    return table.columns.map((column) => {
      const savedValue = savedResponses[`${rowKey}.${column.key}`];
      const originalValue = typedRow[column.key];

      return cleanText(savedValue ?? originalValue) || "—";
    });
  });

  let y = addPageIfNeeded(doc, startY, 25);

  if (table.caption) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(30, 30, 30);
    doc.text(cleanText(table.caption), MARGIN_LEFT, y);
    y += 5;
  }

  autoTable(doc, {
    startY: y,
    head: [table.columns.map((column) => cleanText(column.label))],
    body,
    margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT },
    tableWidth: CONTENT_WIDTH,
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 7,
      cellPadding: 2,
      overflow: "linebreak",
      valign: "top",
      textColor: [30, 30, 30],
      lineColor: [190, 190, 190],
      lineWidth: 0.1,
    },
    headStyles: {
      font: "helvetica",
      fontStyle: "bold",
      fontSize: 7,
      textColor: [255, 255, 255],
      fillColor: [25, 45, 65],
      valign: "top",
    },
    alternateRowStyles: { fillColor: [248, 249, 250] },
  });

  let finalY = getLastTableY(doc, y) + 6;

  for (const note of table.footnotes ?? []) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(7);
    doc.setTextColor(90, 90, 90);

    const lines = doc.splitTextToSize(cleanText(note), CONTENT_WIDTH);

    for (const line of lines) {
      finalY = addPageIfNeeded(doc, finalY, 4);
      doc.text(line, MARGIN_LEFT, finalY);
      finalY += 3.5;
    }

    finalY += 3;
  }

  return finalY;
}

function addPolicyData(
  doc: jsPDF,
  disclosureId: string,
  data: BRSRData,
  startY: number,
): number {
  const policy = data.customResponses[disclosureId];

  if (!policy) {
    return startY;
  }

  const rows = [
  ["Policy / Framework Name", policy?.["policyName"] ?? ""],
  ["Approval Authority", policy?.["approvalAuthority"] ?? ""],
  ["Approval Date", policy?.["approvalDate"] ?? ""],
  ["Scope", policy?.["scope"] ?? ""],
  ["Review Cadence", policy?.["reviewCadence"] ?? ""],
  ["Publication / Web Link", policy?.["webLink"] ?? ""],
].filter((row) => cleanText(row[1]));

  if (!rows.length) {
    return startY;
  }

  const y = addPageIfNeeded(doc, startY, 20);

  autoTable(doc, {
    startY: y,
    body: rows,
    margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT },
    tableWidth: CONTENT_WIDTH,
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 2.5,
      overflow: "linebreak",
      valign: "top",
    },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 55 },
      1: { cellWidth: CONTENT_WIDTH - 55 },
    },
    alternateRowStyles: { fillColor: [248, 249, 250] },
  });

  return getLastTableY(doc, y) + 6;
}

async function addEvidence(
  doc: jsPDF,
  disclosure: Disclosure,
  tenantId: string,
  reportId: string,
  startY: number,
): Promise<number> {
  const evidence = await loadEvidenceFiles(
    tenantId,
    reportId,
    disclosure.id,
  );

  const evidenceRows = evidence
    .filter((item) => cleanText(item.fileName))
    .map((item) => ({
      fileName: cleanText(item.fileName),
      fileSize:
        item.fileSize !== undefined && item.fileSize !== null
          ? `${(Number(item.fileSize) / (1024 * 1024)).toFixed(2)} MB`
          : "—",
      downloadUrl: cleanText(item.downloadUrl),
    }));

  if (!evidenceRows.length) {
    return startY;
  }

  // Keep the evidence heading and its table together where possible.
  let y = prepareGroupStart(doc, startY, 30);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(45, 55, 65);
  doc.text("Evidence", MARGIN_LEFT, y);

  y += 5;

  autoTable(doc, {
    startY: y,
    head: [["Evidence File", "Size", "Reference"]],
    body: evidenceRows.map((item) => [
      item.fileName,
      item.fileSize,
      item.downloadUrl ? "Open evidence" : "Available",
    ]),
    margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT },
    tableWidth: CONTENT_WIDTH,
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 3,
      overflow: "linebreak",
      valign: "middle",
      textColor: [35, 35, 35],
      lineColor: [200, 205, 210],
      lineWidth: 0.1,
    },
    headStyles: {
      font: "helvetica",
      fontStyle: "bold",
      fontSize: 8,
      textColor: [255, 255, 255],
      fillColor: [45, 65, 85],
      halign: "left",
      valign: "middle",
    },
    columnStyles: {
      0: { cellWidth: CONTENT_WIDTH * 0.58 },
      1: {
        cellWidth: CONTENT_WIDTH * 0.17,
        halign: "center",
      },
      2: {
        cellWidth: CONTENT_WIDTH * 0.25,
        halign: "center",
        textColor: [30, 90, 150],
      },
    },
    alternateRowStyles: { fillColor: [248, 249, 250] },
    didDrawCell: (hookData) => {
      if (hookData.section !== "body" || hookData.column.index !== 2) {
        return;
      }

      const item = evidenceRows[hookData.row.index];

      if (item?.downloadUrl) {
        doc.link(
          hookData.cell.x,
          hookData.cell.y,
          hookData.cell.width,
          hookData.cell.height,
          { url: item.downloadUrl },
        );
      }
    },
  });

  return getLastTableY(doc, y) + 8;
}

function addMatrixTable(
  doc: jsPDF,
  data: BRSRData,
  startY: number,
): number {
  let y = addPageIfNeeded(doc, startY, 30);

  // This is a subsection heading only. Section B is added by the caller.
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(50, 50, 50);
  doc.text(
    "B.1 – B.6 Policy and Management Process Matrix",
    MARGIN_LEFT,
    y,
  );

  y += 5;

  const head = [
    [
      "Disclosure",
      ...PRINCIPLES.map((principle) => `P${principle.number}`),
    ],
  ];

  const body = matrixQuestions.map((question) => [
    `${question.number}\n${question.shortLabel}\n${question.question}`,
    ...PRINCIPLES.map((principle) => {
      const cellKey = `${question.id}-P${principle.number}`;

      return cleanText(data.matrixResponses[cellKey]) || "Not supplied";
    }),
  ]);

  autoTable(doc, {
    startY: y,
    head,
    body,
    margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT },
    tableWidth: CONTENT_WIDTH,
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 6.5,
      cellPadding: 2,
      overflow: "linebreak",
      valign: "top",
      textColor: [30, 30, 30],
      lineColor: [190, 190, 190],
      lineWidth: 0.1,
    },
    headStyles: {
      font: "helvetica",
      fontStyle: "bold",
      fontSize: 7,
      textColor: [255, 255, 255],
      fillColor: [8, 32, 51],
      halign: "center",
      valign: "middle",
    },
    columnStyles: {
      0: { cellWidth: 65 },
    },
    didParseCell: (hookData) => {
      if (hookData.section === "body" && hookData.column.index > 0) {
        hookData.cell.styles.halign = "center";
      }
    },
  });

  return getLastTableY(doc, y) + 12;
}

async function addDisclosure(
  doc: jsPDF,
  disclosure: Disclosure,
  data: BRSRData,
  tenantId: string,
  reportId: string,
  startY: number,
): Promise<number> {
  let estimatedHeight = 45;

  if (disclosure.question) estimatedHeight += 15;
  if (disclosure.narrative) estimatedHeight += 15;
  if (data.responses[disclosure.id]?.trim()) estimatedHeight += 15;

  if (disclosure.tables?.length || disclosure.table) {
    estimatedHeight += 45;
  }

  if (data.customResponses[disclosure.id]) {
    estimatedHeight += 30;
  }

  const maxUsableHeight = PAGE_HEIGHT - MARGIN_TOP - MARGIN_BOTTOM;

  let y = prepareGroupStart(
    doc,
    startY,
    Math.min(estimatedHeight, maxUsableHeight),
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(30, 80, 130);

  if (disclosure.number) {
    doc.text(cleanText(disclosure.number), MARGIN_LEFT, y);
  }

  y += 5;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(25, 25, 25);

  const titleLines = doc.splitTextToSize(
    cleanText(disclosure.title),
    CONTENT_WIDTH,
  );

  for (const line of titleLines) {
    y = addPageIfNeeded(doc, y, 6);
    doc.text(line, MARGIN_LEFT, y);
    y += 5;
  }

  y += 2;

  y = addTextBlock(
    doc,
    "Question",
    cleanText(disclosure.question),
    y,
  );

  if (disclosure.applicabilityReason) {
    y = addTextBlock(
      doc,
      "Applicability note",
      cleanText(disclosure.applicabilityReason),
      y,
    );
  }

  if (disclosure.narrative) {
    y = addTextBlock(
      doc,
      "Narrative",
      cleanText(disclosure.narrative),
      y,
    );
  }

  const response = data.responses[disclosure.id];

  if (response?.trim()) {
    y = addTextBlock(doc, "Company Response", response, y);
  }

  if (disclosure.responseType === "policy") {
    y = addPolicyData(doc, disclosure.id, data, y);
  }

  const tables =
    disclosure.tables ?? (disclosure.table ? [disclosure.table] : []);

  for (const table of tables) {
    y = addDisclosureTable(doc, table, disclosure.id, data, y);
  }

  y = await addEvidence(doc, disclosure, tenantId, reportId, y);

  return y + 8;
}

export async function exportBRSRPdf({
  disclosures,
  data,
  tenantId,
  reportId,
  contextLabel = "",
  companyName = "",
  reportingPeriod = "",
}: ExportBRSRPdfOptions): Promise<void> {
  const organizationName = sanitizeFileName(companyName || "Organization");
  const timestamp = getPdfTimestamp();
  const generatedAt = getPdfTimestampLabel();
  const fileName = `${organizationName}_BRSR-Report_${timestamp}.pdf`;

  const picker = window as SavePickerWindow;

  let fileHandle:
    | Awaited<
        ReturnType<NonNullable<SavePickerWindow["showSaveFilePicker"]>>
      >
    | undefined;

  // Open Save As before generating the PDF to preserve browser permission.
  if (picker.showSaveFilePicker) {
    try {
      fileHandle = await picker.showSaveFilePicker({
        suggestedName: fileName,
        types: [
          {
            description: "PDF Document",
            accept: { "application/pdf": [".pdf"] },
          },
        ],
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      console.error("Failed to open Save As dialog:", error);
      return;
    }
  }

  const doc = new jsPDF("portrait", "mm", "a4");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(25, 45, 65);
  doc.text(
    "Business Responsibility and Sustainability Report",
    MARGIN_LEFT,
    30,
    { maxWidth: CONTENT_WIDTH },
  );

  let y = 50;

  if (companyName) {
    doc.setFontSize(12);
    doc.setTextColor(50, 50, 50);
    doc.text(companyName, MARGIN_LEFT, y);
    y += 7;
  }

  if (reportingPeriod) {
    doc.setFontSize(10);
    doc.text(`Reporting Period: ${reportingPeriod}`, MARGIN_LEFT, y);
    y += 7;
  }

  doc.setFontSize(9);
  doc.setTextColor(90, 90, 90);
  doc.text(`Report generated on ${generatedAt}`, MARGIN_LEFT, y);
  y += 7;

  if (contextLabel) {
    doc.text(`Context: ${contextLabel}`, MARGIN_LEFT, y);
    y += 10;
  }

  // Entity information remains at the beginning of the report.
  y = addEntityInformation(doc, data, companyName, reportingPeriod, y);

  // Identify Section A, Section B governance disclosures, and Section C.
  const governanceStartIndex = disclosures.findIndex(
    (disclosure) => cleanText(disclosure.number) === "B.7",
  );

  const principleStartIndex = disclosures.findIndex(
    (disclosure) => cleanText(disclosure.number).startsWith("P"),
  );

  const sectionADisclosures =
    governanceStartIndex >= 0
      ? disclosures.slice(0, governanceStartIndex)
      : principleStartIndex >= 0
        ? disclosures.slice(0, principleStartIndex)
        : disclosures;

  const sectionBGovernance =
    governanceStartIndex >= 0
      ? principleStartIndex >= 0
        ? disclosures.slice(governanceStartIndex, principleStartIndex)
        : disclosures.slice(governanceStartIndex)
      : [];

  const sectionCPrinciples =
    principleStartIndex >= 0
      ? disclosures.slice(principleStartIndex)
      : [];

  /*
   * SECTION A — GENERAL DISCLOSURES
   * Always begins on a new page.
   */
  if (sectionADisclosures.length > 0) {
    doc.addPage();
    y = MARGIN_TOP;

    y = addSectionHeading(doc, "A", "General Disclosures", y);

    for (const disclosure of sectionADisclosures) {
      y = await addDisclosure(
        doc,
        disclosure,
        data,
        tenantId,
        reportId,
        y,
      );
    }
  }

  /*
   * SECTION B — MANAGEMENT AND PROCESS DISCLOSURES
   * The heading and matrix begin together on a new page.
   */
  doc.addPage();
  y = MARGIN_TOP;

  y = addSectionHeading(
    doc,
    "B",
    "Management and Process Disclosures",
    y,
  );

  // The matrix no longer prints a duplicate Section B heading.
  y = addMatrixTable(doc, data, y);

  // B.7–B.12 follow the matrix. Small disclosures can share a page.
  for (const disclosure of sectionBGovernance) {
    y = await addDisclosure(
      doc,
      disclosure,
      data,
      tenantId,
      reportId,
      y,
    );
  }

  /*
   * SECTION C — PRINCIPLES
   * Begins on a new page, with the heading above Principle 1.
   */
  if (sectionCPrinciples.length > 0) {
    doc.addPage();
    y = MARGIN_TOP;

    y = addSectionHeading(doc, "C", "Principles", y);

    let currentPrinciple: number | null = null;

    for (const disclosure of sectionCPrinciples) {
      const match = cleanText(disclosure.number).match(/^P(\d+)/i);
      const principleNumber = match ? Number(match[1]) : null;

      if (
        principleNumber !== null &&
        principleNumber !== currentPrinciple
      ) {
        currentPrinciple = principleNumber;

        const principle = PRINCIPLES.find(
          (item) => item.number === principleNumber,
        );

        if (principle) {
          y = prepareSectionStart(doc, y, 65);

          y = addPrincipleHeading(
            doc,
            principle.number,
            principle.title,
            y,
          );
        }
      }

      y = await addDisclosure(
        doc,
        disclosure,
        data,
        tenantId,
        reportId,
        y,
      );
    }
  }

  // Add the footer only after all pages have been generated.
  addFooter(doc, generatedAt);

  const pdfBlob = doc.output("blob");

  if (fileHandle) {
    try {
      const writable = await fileHandle.createWritable();
      await writable.write(pdfBlob);
      await writable.close();
      return;
    } catch (error) {
      console.error("Failed to save BRSR PDF:", error);
      return;
    }
  }

  // Fallback for browsers without showSaveFilePicker().
  const url = URL.createObjectURL(pdfBlob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 10000);
}