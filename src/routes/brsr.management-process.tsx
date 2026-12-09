import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Link2, Maximize2, Minimize2 } from "lucide-react";
import { PageHeader } from "@/components/brsr/PageHeader";
import { DisclosureList } from "@/components/brsr/DisclosureList";
import { DisclosureStatusBadge } from "@/components/brsr/badges";
import { governanceDisclosures, matrixQuestions } from "@/data/managementProcess";
import { PRINCIPLES, report } from "@/data/report";
import { useBRSRData } from "@/context/BRSRDataContext";

export const Route = createFileRoute("/brsr/management-process")({
  head: () => ({
    meta: [
      { title: "Section B: Management and Process Disclosures — ReUrja BRSR" },
      {
        name: "description",
        content:
          "Section B of the ReUrja BRSR-aligned report: policy coverage across the nine NGRBC principles, governance, leadership and oversight.",
      },
      { property: "og:title", content: "Section B: Management and Process Disclosures — ReUrja BRSR" },
      { property: "og:description", content: "Policy and management process disclosures across all nine principles." },
      { property: "og:type", content: "article" },
      { property: "og:url", content: "/brsr/management-process" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/brsr/management-process" }],
  }),
  component: SectionB,
});

function EditableMatrixCell({
  value,
  placeholder,
  onChange,
  isLinkCell = false,
}: {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  isLinkCell?: boolean;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isEditing, setIsEditing] = useState(!isLinkCell);

  const startEditing = () => {
    if (isLinkCell) setIsEditing(true);
  };

  const resizeTextarea = () => {
    const textarea = textareaRef.current;

    if (!textarea) return;

    // Reset first so the textarea can shrink when text is deleted.
    textarea.style.height = "0px";

    // Then grow exactly to the content height.
    textarea.style.height = `${textarea.scrollHeight}px`;
  };

  useEffect(() => {
    resizeTextarea();
  }, [value, isEditing]);

  useEffect(() => {
    if (!isLinkCell) setIsEditing(true);
  }, [isLinkCell]);

  useEffect(() => {
    if (isEditing) {
      requestAnimationFrame(() => textareaRef.current?.focus());
    }
  }, [isEditing]);

  const getLinkUrl = (link: string) => {
    if (/^https?:\/\//i.test(link)) return link;
    return `https://${link}`;
  };

  return (
    <div className="min-w-0" onClick={startEditing}>
      {isEditing ? (
        <textarea
          ref={textareaRef}
          value={value}
          rows={1}
          dir="ltr"
          placeholder={placeholder}
          onChange={(event) => {
            onChange(event.target.value);

            // Resize immediately after typing.
            requestAnimationFrame(resizeTextarea);
          }}
          onInput={resizeTextarea}
          onBlur={() => {
            if (isLinkCell) setIsEditing(false);
          }}
          className="
            block
            min-h-6
            w-full
            resize-none
            overflow-hidden
            border-0
            bg-transparent
            px-1
            py-0.5
            text-left
            text-[0.95rem]
            leading-relaxed
            text-foreground
            outline-none
            shadow-none
            focus:border-0
            focus:bg-transparent
            focus:ring-0
            focus:outline-none
            placeholder:text-muted-foreground/25
            whitespace-pre-wrap
            wrap-break-word
          "
        />
      ) : null}

      {!isEditing && isLinkCell && value.trim() ? (
        <div className="space-y-1.5">
          {value
            .split("\n")
            .map((link) => link.trim())
            .filter(Boolean)
            .map((link, index) => {
              const href = getLinkUrl(link);

              return (
                <a
                  key={`${link}-${index}`}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => event.stopPropagation()}
                  className="
                    flex
                    min-w-0
                    items-start
                    gap-1.5
                    text-xs
                    leading-relaxed
                    text-primary
                    underline
                    underline-offset-2
                    hover:text-primary-hover
                  "
                  title={link}
                >
                  <Link2 className="mt-0.5 size-3 shrink-0" />
                  <span className="min-w-0 break-all">
                    {link}
                  </span>
                </a>
              );
            })}
        </div>
      ) : null}

      {!isEditing && isLinkCell && !value.trim() ? (
        <span className="block min-h-6 cursor-text px-1 py-0.5 text-[0.95rem] text-muted-foreground/25">
          {placeholder}
        </span>
      ) : null}
    </div>
  );
}


function EditableMatrixTable() {
  const { data, setMatrixResponse } = useBRSRData();

  const values = data.matrixResponses ?? {};

  const updateCell = (cellKey: string, value: string) => {
    setMatrixResponse(cellKey, value);
  };

  return (
    <figure className="my-5">
      <div className="relative max-h-[34rem] overflow-auto rounded-xl border border-border bg-white shadow-[0_1px_2px_rgba(18,35,50,0.05)]">
        <table className="w-full min-w-[64rem] table-fixed border-collapse text-left text-[0.95rem]">
          <colgroup>
            <col style={{ width: "12%" }} />

            {PRINCIPLES.map((p) => (
              <col key={p.number} style={{ width: "9.777%" }} />
            ))}
          </colgroup>

          <thead className="sticky top-0 z-10 bg-[#082033] text-white">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                Disclosure
                <br />
                Question
              </th>

              {PRINCIPLES.map((p) => (
                <th
                  key={p.number}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide"
                >
                  P{p.number}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {matrixQuestions.map((q) => (
              <tr
                key={q.id}
                className="border-t border-border align-top even:bg-surface-subtle/40"
              >
                <td className="min-w-0 px-4 py-3 align-top text-foreground">
                  <div className="break-words">
                    {q.number} {q.shortLabel}
                  </div>
                </td>

                {PRINCIPLES.map((p) => {
                  const cellKey = `${q.id}-P${p.number}`;
                  const value = values[cellKey] ?? "" ;
                  const isLinkCell = q.id === "B-1c";

                  return (
                    <td
                      key={cellKey}
                      className="min-w-0 px-4 py-3 align-top text-left"
                    >
                      <EditableMatrixCell
                        value={value}
                        placeholder={
                          isLinkCell ? "Paste link" : "Enter response"
                        }
                        isLinkCell={isLinkCell}
                        onChange={(newValue) =>
                          updateCell(cellKey, newValue)
                        }
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <figcaption className="mt-2 text-xs leading-relaxed text-muted-foreground">
        Enter validated information for each principle. For B.1.c, enter one
        policy link per line.
      </figcaption>
    </figure>
  );
}


function SectionB() {
  const [expandAll, setExpandAll] = useState(false);

  return (
    <div>
      <PageHeader
        eyebrow="Section B"
        title="Management and Process Disclosures"
        lead="Policy coverage across the nine NGRBC principles, together with governance, leadership and oversight disclosures."
        meta={
          <>
            <DisclosureStatusBadge status="pending-validation" />
            <span className="text-sm text-muted-foreground">{report.reportingYearLabel}</span>
          </>
        }
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6">
        <section aria-labelledby="matrix" id="matrix" className="scroll-mt-24">
          <h2 id="matrix-h" className="font-display text-2xl font-bold tracking-tight text-foreground">
            Policy and management process matrix
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            The matrix reports mapping status per principle. A completed matrix requires the company's policy set,
            approval records and value-chain coverage decisions.
          </p>
          <EditableMatrixTable />
          <div className="mt-6 space-y-3">
            {matrixQuestions.map((q) => (
              <div key={q.id} id={q.id} className="scroll-mt-24 rounded-xl border border-border bg-surface p-4">
                <p className="font-mono text-xs text-muted-foreground">{q.number}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground">{q.question}</p>
                {q.note ? <p className="mt-1.5 text-xs italic text-muted-foreground">{q.note}</p> : null}
              </div>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="governance"
          id="governance"
          className="scroll-mt-24"
        >
          <div className="flex items-center justify-between gap-4">
            <h2
              id="governance-h"
              className="font-display text-2xl font-bold tracking-tight text-foreground"
            >
              Governance, leadership and oversight
            </h2>

            <button
              type="button"
              onClick={() => setExpandAll((current) => !current)}
              className="
        no-print
        inline-flex
        shrink-0
        items-center
        gap-2
        rounded-lg
        bg-primary
        px-4
        py-2.5
        text-sm
        font-semibold
        text-white
        transition-colors
        hover:bg-primary-hover
      "
            >
              {expandAll ? (
                <>
                  <Minimize2 className="size-4" />
                  COLLAPSE ALL
                </>
              ) : (
                <>
                  <Maximize2 className="size-4" />
                  EXPAND ALL
                </>
              )}
            </button>
          </div>

          <div className="mt-5">
            <DisclosureList
              disclosures={governanceDisclosures}
              contextLabel="Section B · Governance, leadership and oversight"
              expandAll={expandAll}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
