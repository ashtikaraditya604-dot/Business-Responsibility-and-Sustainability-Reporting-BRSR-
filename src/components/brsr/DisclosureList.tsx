import { DisclosureItem } from "./DisclosureItem";
import type { Disclosure } from "@/data/types";

export function DisclosureList({
  disclosures,
  contextLabel,
  expandAll = false,
  readOnly = false,
}: {
  disclosures: Disclosure[];
  contextLabel: string;
  expandAll?: boolean;
  readOnly?: boolean;
}) {
  return (
    <div className="space-y-3">
      {disclosures.map((d) => (
        <DisclosureItem
          key={d.id}
          disclosure={d}
          contextLabel={contextLabel}
          forceOpen={expandAll}
          readOnly={readOnly}
        />
      ))}
    </div>
  );
}