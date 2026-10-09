import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Check, FileText, Link2, Minus, Plus, Upload, X } from "lucide-react";
import { BookmarkButton } from "./BookmarkButton";
import { GlossaryText } from "./GlossaryText";
import { DataTable } from "./DataTable";
import { AssuranceBadge, DisclosureStatusBadge, TierBadge } from "./badges";
import type { Disclosure } from "@/data/types";
import { useBRSRData } from "@/context/BRSRDataContext";
import {
  uploadEvidenceFile,
  loadEvidenceFiles,
  type EvidenceMetadata,
  type EvidenceFile,
} from "@/lib/brsrFirestore";

function PolicyDataContainer({
  disclosureId,
  readOnly = false,
}: {
  disclosureId: string;
  readOnly?: boolean;
}) {
  const {
    data,
    setCustomResponse,
  } = useBRSRData();

  const saved =
    data.customResponses[disclosureId] ?? {};

  const [policyName, setPolicyName] = useState(
    saved["policyName"] ?? "",
  );

  const [approvalAuthority, setApprovalAuthority] =
    useState(saved["approvalAuthority"] ?? "");

  const [approvalDate, setApprovalDate] =
    useState(saved["approvalDate"] ?? "");

  const [scope, setScope] =
    useState(saved["scope"] ?? "");

  const [reviewCadence, setReviewCadence] =
    useState(saved["reviewCadence"] ?? "");

  const [webLink, setWebLink] =
    useState(saved["webLink"] ?? "");

    useEffect(() => {
  const saved = data.customResponses[disclosureId] ?? {};

  setPolicyName(saved["policyName"] ?? "");
  setApprovalAuthority(saved["approvalAuthority"] ?? "");
  setApprovalDate(saved["approvalDate"] ?? "");
  setScope(saved["scope"] ?? "");
  setReviewCadence(saved["reviewCadence"] ?? "");
  setWebLink(saved["webLink"] ?? "");
}, [data.customResponses, disclosureId]);

  const update = (
    field: string,
    value: string,
  ) => {
    setCustomResponse(
      disclosureId,
      field,
      value,
    );
  };
  


  return (
    <div className="mt-5 rounded-xl border border-border bg-tint-blue p-5">
      <div className="mb-4">
        <p className="text-sm font-semibold text-foreground">
          Policy / Framework Details
        </p>

        <p className="mt-1 text-xs text-muted-foreground">
          Add the validated details of the applicable cyber security and data
          privacy policy or framework.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">

        <div>
          <label className="text-xs font-medium text-muted-foreground">
            Policy / Framework Name
          </label>

          <input
            type="text"
            value={policyName}
            readOnly={readOnly}
            onChange={(e) => {
  setPolicyName(e.target.value);
  update("policyName", e.target.value);
}}
            placeholder="Enter policy / framework name"
            className="mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground/30 focus:border-primary"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground">
            Approval Authority
          </label>

          <input
            type="text"
            value={approvalAuthority}
            readOnly={readOnly}
            onChange={(e) => {
  setApprovalAuthority(e.target.value);
  update(
    "approvalAuthority",
    e.target.value,
  );
}}
            placeholder="Enter approving authority"
            className="mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground/30 focus:border-primary"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground">
            Approval Date
          </label>

          <input
            type="date"
            value={approvalDate}
            readOnly={readOnly}
            onChange={(e) => {
  setApprovalDate(e.target.value);
  update(
    "approvalDate",
    e.target.value,
  );
}}
            className="mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground">
            Review Cadence
          </label>

          <input
            type="text"
            value={reviewCadence}
            readOnly={readOnly}
            onChange={(e) => {
  setReviewCadence(e.target.value);
  update(
    "reviewCadence",
    e.target.value,
  );
}}
            placeholder="e.g. Annual"
            className="mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground/30 focus:border-primary"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs font-medium text-muted-foreground">
            Scope
          </label>

          <textarea
            value={scope}
            readOnly={readOnly}
            onChange={(e) => {
  setScope(e.target.value);
  update("scope", e.target.value);
}}
            placeholder="Describe the scope of the policy / framework"
            rows={3}
            className="mt-1.5 w-full resize-y rounded-lg border border-border bg-surface px-3 py-2 text-sm leading-6 text-foreground outline-none placeholder:text-muted-foreground/30 focus:border-primary"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs font-medium text-muted-foreground">
            Publication / Web Link
          </label>

          <input
            type="url"
            value={webLink}
            readOnly={readOnly}
            onChange={(e) => {
  setWebLink(e.target.value);
  update("webLink", e.target.value);
}}
            placeholder="https://..."
            dir="ltr"
            className="mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground/30 focus:border-primary"
          />
        </div>

      </div>
    </div>
  );
}

function ProductChannelsContainer() {
  const [channel, setChannel] = useState("");
  const [description, setDescription] = useState("");
  const [webLink, setWebLink] = useState("");

  return (
    <div className="mt-5 rounded-xl border border-border bg-tint-blue p-5">
      <div className="mb-4">
        <p className="text-sm font-semibold text-foreground">
          Product / Service Information Channels
        </p>

        <p className="mt-1 text-xs text-muted-foreground">
          Add the channels or platforms through which information about
          products and services is made available to consumers.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">

        <div>
          <label className="text-xs font-medium text-muted-foreground">
            Channel / Platform
          </label>

          <input
            type="text"
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            placeholder="e.g. Company website"
            className="mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground/30 focus:border-primary"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground">
            Web Link
          </label>

          <input
            type="url"
            value={webLink}
            onChange={(e) => setWebLink(e.target.value)}
            placeholder="https://..."
            dir="ltr"
            className="mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground/30 focus:border-primary"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs font-medium text-muted-foreground">
            Description
          </label>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the information provided through this channel"
            rows={3}
            className="mt-1.5 w-full resize-y rounded-lg border border-border bg-surface px-3 py-2 text-sm leading-6 text-foreground outline-none placeholder:text-muted-foreground/30 focus:border-primary"
          />
        </div>

      </div>
    </div>
  );
}

function SummaryEvidence({
  evidence,
}: {
  evidence: EvidenceFile[];
}) {
  return (
    <div className="mt-5 border-t border-border pt-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Evidence
      </p>

      {evidence.length > 0 ? (
        <ul className="mt-2 space-y-2">
          {evidence.map((item) => (
            <li
              key={item.id}
              className="flex min-w-0 items-start gap-2"
            >
              <FileText
                aria-hidden="true"
                className="mt-1 size-4 shrink-0 text-primary"
              />

              <a
                href={item.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="break-words text-sm font-medium text-primary underline underline-offset-2 hover:text-primary-hover"
              >
                {item.fileName}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">
          No evidence uploaded
        </p>
      )}
    </div>
  );
}

function EvidenceRail({
  disclosure,
  evidenceFiles,
  uploadedEvidence,
  onEvidenceFilesChange,
}: {
  disclosure: Disclosure;
  evidenceFiles: File[];
  uploadedEvidence: EvidenceFile[];
  onEvidenceFilesChange: (
    files: File[],
  ) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAX_EVIDENCE_FILE_SIZE = 1024 * 1024; // 1 MB

  const handleEvidenceUpload = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(
      event.target.files ?? [],
    );

    if (files.length === 0) {
      return;
    }

    const validFiles = files.filter(
      (file) =>
        file.size <= MAX_EVIDENCE_FILE_SIZE,
    );

    const oversizedFiles = files.filter(
      (file) =>
        file.size > MAX_EVIDENCE_FILE_SIZE,
    );

    if (oversizedFiles.length > 0) {
      const fileNames = oversizedFiles
        .map((file) => file.name)
        .join(", ");

      alert(
        `The following file(s) exceed the 1 MB limit and were not added:\n\n${fileNames}`,
      );
    }

    if (validFiles.length > 0) {
      onEvidenceFilesChange([
        ...evidenceFiles,
        ...validFiles,
      ]);
    }

    // Allow the same file to be selected again
    event.target.value = "";
  };

  const removeEvidence = (index: number) => {
    onEvidenceFilesChange(
      evidenceFiles.filter(
        (_, fileIndex) => fileIndex !== index,
      ),
    );
  };

  return (
    <div className="mt-5 grid gap-4 rounded-xl border border-border-strong bg-tint-blue p-4 sm:grid-cols-2">
      {/* Evidence */}
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Evidence
        </p>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.jpg,.jpeg,.png,.txt"
          onChange={handleEvidenceUpload}
        />

        {/* Existing evidence records */}
        {evidenceFiles.length === 0 && disclosure.evidence.length > 0 && (
          <ul className="mt-2 space-y-2">
            {disclosure.evidence.map((item) => (
              <li
                key={item.id}
                className="flex min-w-0 items-start gap-2 text-[0.95rem] text-foreground"
              >
                <FileText
                  aria-hidden="true"
                  className="mt-1 size-3.5 shrink-0 text-muted-foreground"
                />

                <span className="min-w-0 break-words">
                  {item.href ? (
                    <a
                      href={item.href}
                      className="text-primary underline underline-offset-2 hover:text-primary-hover"
                    >
                      {item.label}
                    </a>
                  ) : (
                    item.label
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}

        {/* User-uploaded files */}
        {evidenceFiles.length > 0 && (
          <ul className="mt-2 space-y-2">
            {evidenceFiles.map((file, index) => (
              <li
                key={`${file.name}-${index}`}
                className="flex min-w-0 items-start gap-2"
              >
                <FileText
                  aria-hidden="true"
                  className="mt-1 size-4 shrink-0 text-primary"
                />

                <div className="min-w-0 flex-1">
                  <a
  href={URL.createObjectURL(file)}
  target="_blank"
  rel="noopener noreferrer"
  className="break-words text-[0.95rem] font-medium text-primary underline underline-offset-2 hover:text-primary-hover"
>
  {file.name}
</a>

                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeEvidence(index)}
                  aria-label={`Remove ${file.name}`}
                  className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Add evidence button */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="
            mt-3
            inline-flex
            items-center
            gap-2
            rounded-lg
            border
            border-border
            bg-surface
            px-3
            py-2
            text-sm
            font-medium
            text-foreground
            transition-colors
            hover:bg-surface-elevated
            hover:border-primary
          "
        >
          <Upload aria-hidden="true" className="size-4" />
          Add evidence
        </button>

        {/* Uploaded evidence stored in Firebase */}
{uploadedEvidence.length > 0 && (
  <ul className="mt-2 space-y-2">
    {uploadedEvidence.map((item) => (
      <li
        key={item.id}
        className="flex min-w-0 items-start gap-2"
      >
        <FileText
          aria-hidden="true"
          className="mt-1 size-4 shrink-0 text-primary"
        />

        <div className="min-w-0 flex-1">
          <a
            href={item.downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="break-words text-[0.95rem] font-medium text-primary underline underline-offset-2 hover:text-primary-hover"
          >
            {item.fileName}
          </a>

          <p className="mt-0.5 text-xs text-muted-foreground">
            {(item.fileSize / (1024 * 1024)).toFixed(2)} MB
          </p>
        </div>
      </li>
    ))}
  </ul>
)}

        {evidenceFiles.length > 0 && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="ml-3 text-xs font-medium text-primary hover:underline"
          >
            Add another
          </button>
        )}
      </div>

      {/* Evidence metadata */}
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-[0.95rem]">
        <dt className="text-muted-foreground">Data owner</dt>
        <dd className="min-w-0 break-words text-foreground">
          {disclosure.dataOwner ?? "Pending nomination"}
        </dd>

        <dt className="text-muted-foreground">Last validated</dt>
        <dd className="min-w-0 break-words text-foreground">
          {disclosure.lastUpdated ?? "Not yet validated"}
        </dd>

        <dt className="text-muted-foreground">Assurance</dt>
        <dd className="min-w-0">
          <AssuranceBadge assurance={disclosure.assurance} />
        </dd>
      </dl>
    </div>
  );
}

export function DisclosureItem({
  disclosure,
  contextLabel,
  defaultOpen = false,
  forceOpen,
  readOnly = false,
}: {
  disclosure: Disclosure;
  contextLabel: string;
  defaultOpen?: boolean;
  forceOpen?: boolean;
  readOnly?: boolean;
}) {
  const {
  saveData,
  identity,
  data,
  setResponse,
  setCustomResponse,
} = useBRSRData();

  const [saving, setSaving] = useState(false);

  const [saved, setSaved] = useState(false);

  const [evidenceFiles, setEvidenceFiles] = useState<File[]>([]);
  const [uploadedEvidence, setUploadedEvidence] =
  useState<EvidenceFile[]>([]);

  useEffect(() => {
  if (!identity) {
    setUploadedEvidence([]);
    return;
  }

  let cancelled = false;

  const loadEvidence = async () => {
    try {
      const evidence = await loadEvidenceFiles(
        identity.tenantId,
        identity.reportId,
        disclosure.id,
      );

      if (!cancelled) {
        setUploadedEvidence(evidence);
      }
    } catch (error) {
      console.error(
        "Failed to load evidence files:",
        error,
      );

      if (!cancelled) {
        setUploadedEvidence([]);
      }
    }
  };

  void loadEvidence();

  return () => {
    cancelled = true;
  };
}, [
  identity?.tenantId,
  identity?.reportId,
  disclosure.id,
]);

  const handleSaveData = async () => {
    try {
      setSaving(true);
      setSaved(false);

      if (!identity) {
        throw new Error(
          "No report is currently selected.",
        );
      }

      const newlyUploadedEvidence: EvidenceFile[] = [];

for (const file of evidenceFiles) {
  const uploaded =
    await uploadEvidenceFile(
      identity.tenantId,
      identity.reportId,
      disclosure.id,
      file,
    );

  newlyUploadedEvidence.push(
  ...uploaded.files,
);
}

if (newlyUploadedEvidence.length > 0) {
  setUploadedEvidence((current) => [
    ...current,
    ...newlyUploadedEvidence,
  ]);
}

await saveData();

setEvidenceFiles([]);

      setSaved(true);

      window.setTimeout(() => {
        setSaved(false);
      }, 2000);
    } catch (error) {
      console.error(
        "Failed to save BRSR data:",
        error,
      );

      alert(
        "Failed to save data. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const [open, setOpen] = useState(defaultOpen);
  useEffect(() => {
    if (forceOpen !== undefined) {
      setOpen(forceOpen);
    }
  }, [forceOpen]);
  const [copied, setCopied] = useState(false);
 const responseText =
  data.responses[disclosure.id] ??
  disclosure.narrative ??
  "";
  const ref = useRef<HTMLDivElement>(null);
  const responseTextareaRef = useRef<HTMLTextAreaElement>(null);
  const pathname = useRouterState({ select: (st) => st.location.pathname });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const applyHash = () => {
      if (window.location.hash.slice(1) === disclosure.id) {
        setOpen(true);
        window.requestAnimationFrame(() => {
          ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      }
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [disclosure.id]);

  const copyLink = async () => {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}${window.location.pathname}#${disclosure.id}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.location.hash = disclosure.id;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const tables = disclosure.tables ?? (disclosure.table ? [disclosure.table] : []);

  const resizeResponseTextarea = (
    textarea: HTMLTextAreaElement,
  ) => {
    textarea.style.height = "auto";
    textarea.style.height = `${Math.max(
      textarea.scrollHeight,
      80,
    )}px`;
  };

  return (
    <div
      ref={ref}
      id={disclosure.id}
      data-print-expand
      className={`scroll-mt-28 overflow-hidden rounded-xl border bg-surface shadow-[0_1px_2px_rgba(18,35,50,0.04)] transition-colors target:border-primary ${open ? "border-primary/50" : "border-border"
        }`}
    >
      <div className="flex items-start gap-2 p-4 sm:p-5">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${disclosure.id}-panel`}
          onClick={() => setOpen((v) => !v)}
          className="group grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-start gap-3 text-left"
        >
          <span className="min-w-0">
            <span className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-border bg-surface-subtle px-2 py-0.5 text-[0.75rem] font-semibold tabular-nums text-primary">
                {disclosure.number}
              </span>
              <DisclosureStatusBadge status={disclosure.status} />
              {disclosure.tier ? <TierBadge tier={disclosure.tier} /> : null}
            </span>
            <span className="mt-2.5 block font-display text-[1.1rem] font-semibold leading-snug text-foreground group-hover:text-primary">
              {disclosure.title}
            </span>
            {!open ? (
              <span className="mt-1.5 line-clamp-2 block text-[0.95rem] leading-relaxed text-muted-foreground">
                {disclosure.question}
              </span>
            ) : null}
          </span>
          <span
            aria-hidden="true"
            className="mt-1 grid size-8 shrink-0 place-items-center rounded-full border border-border text-primary transition-colors group-hover:border-primary group-hover:bg-tint-blue"
          >
            {open ? <Minus className="size-4" /> : <Plus className="size-4" />}
          </span>
        </button>
        {!readOnly && (
  <button
    type="button"
    onClick={copyLink}
    aria-label={`Copy link to disclosure ${disclosure.number}`}
    className="no-print mt-1 shrink-0 rounded-md border border-border p-2 text-muted-foreground transition-colors hover:border-primary hover:text-primary"
  >
    {copied ? (
      <Check
        aria-hidden="true"
        className="size-4 text-status-green"
      />
    ) : (
      <Link2
        aria-hidden="true"
        className="size-4"
      />
    )}
  </button>
)}
        {!readOnly && (
  <BookmarkButton
    id={disclosure.id}
    number={disclosure.number}
    title={disclosure.title}
    context={contextLabel}
    route={pathname}
  />
)}
      </div>

      <div
        id={`${disclosure.id}-panel`}
        data-print-panel
        hidden={!open}
        className="border-t border-border bg-surface px-4 pb-6 pt-5 sm:px-6"
      >
        <p className="text-[0.95rem] leading-relaxed text-muted-foreground">
          <GlossaryText text={disclosure.question} />
        </p>

        {disclosure.applicabilityReason ? (
          <p className="mt-4 rounded-xl border border-border-strong bg-tint-blue p-4 text-[0.95rem] leading-relaxed text-foreground">
            <span className="font-semibold text-primary">Applicability note. </span>
            {disclosure.applicabilityReason}
          </p>
        ) : null}

        {disclosure.narrative ? (
          <p className="mt-4 text-[1rem] leading-relaxed text-foreground">
            <GlossaryText text={disclosure.narrative} />
          </p>
        ) : null}
        {disclosure.responseType === "policy" ? (
  <PolicyDataContainer
    disclosureId={disclosure.id}
    readOnly={
      readOnly &&
      ["P1.E.4", "P3.E.4", "P9.E.5"].includes(
        disclosure.number ?? "",
      )
    }
  />
) : null}

        {tables.map((table, i) => (
          <DataTable
            key={i}
            table={table}
            disclosureId={disclosure.id}
            exportName={`omnevu-brsr-${disclosure.number}-${table.caption ?? "table"}`}
            exportMeta={[
              `OmneVu BRSR-aligned disclosure ${disclosure.number} — ${disclosure.title}`,
              `Context: ${contextLabel}`,
              "Status: data pending company validation. Blank or 'Pending' cells are not zero values.",
            ]}
            readOnly={readOnly}
          />
        ))}

        {!readOnly && (
  <div className="mt-4 flex justify-end">
    <button
      type="button"
      onClick={handleSaveData}
      disabled={saving}
      className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Check className="size-4" />
      {saving
        ? "Saving..."
        : saved
          ? "Saved"
          : "Save data"}
    </button>
  </div>
)}

        {!disclosure.narrative && tables.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border-strong bg-surface p-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-status-orange/40 bg-status-orange/10 px-2.5 py-1 text-[0.78rem] font-medium text-status-orange">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-status-orange"
              />
              Awaiting validated data
            </span>

            <p className="mt-3 font-display text-base font-semibold text-foreground">
              {responseText.trim()
                ? "Company response"
                : "Data pending company validation"}
            </p>

            <textarea
              ref={responseTextareaRef}
              value={responseText}
              readOnly={readOnly}
              rows={3}
              dir="ltr"
              placeholder={
                disclosure.number === "B.7"
                  ? "Enter the director's statement covering ESG challenges, targets and achievements..."
                  : disclosure.number === "B.8"
                    ? "Enter the details of the highest authority responsible for implementation and oversight of the Business Responsibility policies..."
                    : disclosure.number === "B.9"
                      ? "Enter the details of the Committee of the Board / Director responsible for sustainability-related decision making..."
                      : disclosure.number === "B.10"
                        ? "Enter details of the review of NGRBC principles, policy performance and statutory compliance..."
                        : disclosure.number === "B.11"
                          ? "Enter details of the independent external assessment, including the external agency and assessment outcome..."
                          : disclosure.number === "B.12"
                            ? "Enter the reasons why any NGRBC principles are not covered by a policy..."
                            : "Enter the validated response here..."
              }
              onChange={(event) => {
  setResponse(
    disclosure.id,
    event.target.value,
  );

  resizeResponseTextarea(event.currentTarget);
}}
              onInput={(event) => {
                resizeResponseTextarea(event.currentTarget);
              }}
             className={`
  mt-3
  block
  w-full
  min-w-0
  min-h-[80px]
  resize-none
  overflow-hidden
  rounded-lg
  border-0
  bg-transparent
  p-0
  text-[0.95rem]
  leading-relaxed
  text-left
  text-foreground
  outline-none
  focus:border-0
  focus:outline-none
  focus:ring-0
  placeholder:text-muted-foreground/30
  whitespace-pre-wrap
  break-words
  [overflow-wrap:anywhere]
  ${readOnly ? "cursor-default" : "cursor-text"}
`}
            />
          </div>
        ) : null}

{readOnly ? (
  <SummaryEvidence
    evidence={uploadedEvidence}
  />
) : (
  <EvidenceRail
    disclosure={disclosure}
    evidenceFiles={evidenceFiles}
    uploadedEvidence={uploadedEvidence}
    onEvidenceFilesChange={setEvidenceFiles}
  />
)}
      </div>
    </div>
  );
}
