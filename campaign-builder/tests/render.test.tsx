import { describe, expect, it } from "vitest";
import { renderToStaticMarkup as html } from "react-dom/server";
import { CAMPAIGN_TYPES } from "@/lib/types";
import { CAMPAIGN_TYPE_COPY, CUSTOM_COPY, HELPER_ROWS } from "@/lib/copy";
import { TypeDescription, TypePicker, TypeReminder, TypeSwitchDialog, WhichShouldIPick, CompareDialog } from "@/components/type-ui";
import { Review, showsPayoutClocks, afterApproval } from "@/components/review";
import { diffPreset } from "@/lib/presets";
import { updateField } from "@/lib/campaign";
import { validate } from "@/lib/validation";
import { connected, fresh, withType } from "./helpers";

const noop = () => {};
const review = (t: (typeof CAMPAIGN_TYPES)[number] | "custom") => {
  const c = t === "custom" ? fresh() : withType(t);
  return html(<Review c={c} issues={validate(c, { platform: connected, takenSlugs: [] })} platform={connected} onCreate={noop} isNew />);
};
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;");

describe("each location in 2.2 renders the selected type's copy", () => {
  for (const t of CAMPAIGN_TYPES) {
    const k = CAMPAIGN_TYPE_COPY[t];
    it(`${t}: picker card`, () => {
      const m = html(<TypePicker selected={t} onPick={noop} onCompare={noop} />);
      for (const s of [k.tagline, k.youPay, k.creatorPosts]) expect(m).toContain(esc(s));
      expect(m).toContain("Compare types");
    });
    it(`${t}: Basics description with "Turns on"`, () => {
      const m = html(<TypeDescription type={t} />);
      expect(m).toContain(esc(k.whatItIs));
      expect(m).toContain("Turns on");
      for (const label of k.turnsOn) expect(m).toContain(esc(label));
    });
    it(`${t}: step header reminder`, () => expect(html(<TypeReminder type={t} />)).toContain(esc(k.reminder)));
    it(`${t}: review summary and after-approval`, () => {
      const m = review(t);
      expect(m).toContain("What this campaign is");
      expect(m).toContain(esc(k.whatItIs));
      expect(m).toContain("What happens after approval");
      for (const s of k.afterApproval) expect(m).toContain(esc(s));
    });
  }
  it("type-switch dialog shows old and new descriptions side by side", () => {
    const c = updateField(withType("paid_partnership"), "contract.exclusivity", "full");
    const m = html(<TypeSwitchDialog c={c} to="ugc" diff={diffPreset(c, "ugc")} onApply={noop} onCancel={noop} />);
    expect(m).toContain(esc(CAMPAIGN_TYPE_COPY.paid_partnership.whatItIs));
    expect(m).toContain(esc(CAMPAIGN_TYPE_COPY.ugc.whatItIs));
    expect(m).toContain("You edited this");
  });
  it("Custom campaigns say so everywhere", () => {
    expect(html(<TypeDescription type="custom" />)).toContain(CUSTOM_COPY.tagline);
    expect(html(<TypeReminder type="custom" />)).toContain("Custom: you chose your own features");
    expect(review("custom")).toContain("Custom: you chose your own features");
  });
  it("compare dialog has all five columns", () => {
    const m = html(<CompareDialog onClose={noop} />);
    for (const t of CAMPAIGN_TYPES) expect(m).toContain(esc(CAMPAIGN_TYPE_COPY[t].name));
  });
});

describe("Which should I pick?", () => {
  it("renders every situation with its suggested type, wired to the right type", () => {
    const picked: string[] = [];
    const tree = WhichShouldIPick({ selected: "ugc", onPick: (t) => picked.push(t) });
    const m = html(tree);
    for (const r of HELPER_ROWS) {
      expect(m).toContain(esc(r.situation));
      expect(m).toContain(`data-testid="helper-row-${r.type}"`);
    }
    // Walk the element tree and fire each row's onClick.
    const rows: { type: string; click: () => void }[] = [];
    const walk = (n: unknown) => {
      if (!n || typeof n !== "object") return;
      const el = n as { props?: { children?: unknown; onClick?: () => void; "data-testid"?: string } };
      const id = el.props?.["data-testid"];
      if (id?.startsWith("helper-row-") && el.props?.onClick) rows.push({ type: id.slice(11), click: el.props.onClick });
      const ch = el.props?.children;
      (Array.isArray(ch) ? ch.flat(Infinity) : [ch]).forEach(walk);
    };
    walk(tree);
    expect(rows).toHaveLength(5);
    rows.forEach((r) => r.click());
    expect(picked).toEqual(HELPER_ROWS.map((r) => r.type));
    expect(rows.map((r) => r.type)).toEqual(HELPER_ROWS.map((r) => r.type));
  });
});

describe("Review", () => {
  it("shows both payout clocks for Hybrid only", () => {
    for (const t of CAMPAIGN_TYPES) {
      expect(showsPayoutClocks(withType(t)), t).toBe(t === "hybrid");
      expect(review(t).includes('data-testid="payout-clocks"'), t).toBe(t === "hybrid");
    }
    expect(review("hybrid")).toContain("Clock 1");
    expect(review("hybrid")).toContain("Clock 2");
    expect(review("hybrid")).toContain("60 days");
    expect(review("custom")).not.toContain("payout-clocks");
  });
  it("Seeding says output is not guaranteed", () => {
    expect(review("seeding")).toContain("Output is not guaranteed");
    expect(review("ugc")).not.toContain("Output is not guaranteed");
  });
  it("Create is disabled while a hard error exists", () => {
    const bad = withType("affiliate");
    const m = html(<Review c={bad} issues={validate(bad, { platform: { connected: false, kind: "shopify" }, takenSlugs: [] })} platform={{ connected: false, kind: "shopify" }} onCreate={noop} isNew />);
    expect(m).toMatch(/<button[^>]*disabled=""[^>]*>Create campaign/);
    expect(review("seeding")).not.toMatch(/<button[^>]*disabled=""[^>]*>Create campaign/);
  });
  it("custom campaigns get a generic after-approval derived from their features", () => {
    expect(afterApproval(fresh()).length).toBeGreaterThan(0);
  });
});
