"use client";
import type { Campaign, Issue, Platform } from "@/lib/types";
import { CAMPAIGN_TYPE_COPY, CUSTOM_COPY, FEATURE_LABELS } from "@/lib/copy";
import { FEATURE_IDS } from "@/lib/types";
import { READINESS_RULES, hardErrors } from "@/lib/validation";
import { Badge, Button, Card, KPI, Notice } from "./ui";
import { PayoutClocks } from "./panels";

/** Section 3.5: the two payout clocks are a Hybrid-only element. */
export const showsPayoutClocks = (c: Pick<Campaign, "type">) => c.type === "hybrid";

export function afterApproval(c: Campaign): string[] {
  if (c.type !== "custom") return CAMPAIGN_TYPE_COPY[c.type].afterApproval;
  const steps: string[] = [];
  if (c.features.gifting) steps.push("Gift ships to the creator");
  if (c.features.contract) steps.push("Creator accepts and signs the contract");
  if (c.features.deliverables) steps.push("Creator submits deliverables and you approve them");
  if (c.features.paidOffer) steps.push("Flat fee is paid");
  if (c.features.commission) steps.push("Sales are tracked, then commission is paid after the payout hold");
  return steps.length ? steps : ["Creators are recruited when the campaign goes live"];
}

export function Review({ c, issues, platform, onCreate, isNew }: { c: Campaign; issues: Issue[]; platform: Platform; onCreate: () => void; isNew: boolean }) {
  void platform;
  const hard = hardErrors(issues);
  const failing = (id: string) => issues.filter((i) => i.id === id);
  const known = new Set(READINESS_RULES.map((r) => r.id));
  const extras = issues.filter((i) => !known.has(i.id));
  const on = FEATURE_IDS.filter((f) => c.features[f]);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <KPI label="Status" value={hard.length ? "Needs attention" : "Ready to go"} sub={hard.length ? `${hard.length} to fix before you can create` : "All required details are filled in"} />
        <KPI label="Features on" value={on.length} sub={c.type === "custom" ? CUSTOM_COPY.name : CAMPAIGN_TYPE_COPY[c.type].name} />
        <KPI label="Warnings" value={issues.length - hard.length} sub="Won't block you" />
      </div>
      {c.type === "seeding" && (
        <Notice tone="warn"><b>Output is not guaranteed.</b> Creators may post or may not, and you have no control over it.</Notice>
      )}
      <Card>
        <h3 className="serif text-lg">What this campaign is</h3>
        <p className="mt-1 text-sm font-medium">{c.type === "custom" ? CUSTOM_COPY.tagline : CAMPAIGN_TYPE_COPY[c.type].tagline}</p>
        <p className="mt-1 text-sm text-muted">{c.type === "custom" ? CUSTOM_COPY.whatItIs : CAMPAIGN_TYPE_COPY[c.type].whatItIs}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {on.map((f) => <Badge key={f} tone="info">{FEATURE_LABELS[f]}</Badge>)}
        </div>
      </Card>
      {showsPayoutClocks(c) && (
        <Card>
          <h3 className="serif mb-3 text-lg">Two payout clocks</h3>
          <PayoutClocks c={c} />
        </Card>
      )}
      <Card>
        <h3 className="serif text-lg">What happens after approval</h3>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">{afterApproval(c).map((s) => <li key={s}>{s}</li>)}</ol>
      </Card>
      <Card>
        <h3 className="serif text-lg">Readiness</h3>
        {issues.length === 0 ? (
          <p className="mt-2 text-sm text-pos" data-testid="readiness">All checks passed.</p>
        ) : (
          <ul className="mt-2 space-y-2 text-sm" data-testid="readiness">
            {READINESS_RULES.flatMap((r) => failing(r.id).map((i) => ({ r, i }))).map(({ r, i }) => (
              <li key={i.message} data-rule={r.id} data-state={r.severity === "hard" ? "error" : "warn"} className="flex gap-2">
                <Badge tone={r.severity === "hard" ? "bad" : "warn"}>{r.severity === "hard" ? "Blocks Create" : "Warning"}</Badge>
                <span>{i.message}</span>
              </li>
            ))}
            {extras.map((i) => (
              <li key={i.message} className="flex gap-2"><Badge tone={i.severity === "hard" ? "bad" : "warn"}>{i.severity === "hard" ? "Blocks Create" : "Warning"}</Badge><span>{i.message}</span></li>
            ))}
          </ul>
        )}
      </Card>
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted">{hard.length ? `Fix ${hard.length} problem${hard.length > 1 ? "s" : ""} to continue.` : "Nothing is saved until you create it."}</p>
        <Button variant="primary" disabled={hard.length > 0} onClick={onCreate}>{isNew ? "Create campaign" : "Save changes"}</Button>
      </div>
    </div>
  );
}
