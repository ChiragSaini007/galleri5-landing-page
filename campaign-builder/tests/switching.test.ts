import { describe, expect, it } from "vitest";
import { applyPreset, defaultSelection, diffPreset, hasEdits } from "@/lib/presets";
import { setFeature, updateField } from "@/lib/campaign";
import { fresh, named, withType } from "./helpers";

describe("switching type mid-flow", () => {
  it("a pristine form applies without a prompt (no edits)", () => {
    expect(hasEdits(named(fresh()))).toBe(false);
  });

  it("edited fields are detected, listed in the diff and kept by default", () => {
    let c = withType("paid_partnership");
    c = updateField(c, "deliverables.postRequirementsText", "My own specs");
    c = updateField(c, "contract.exclusivity", "full");
    expect(hasEdits(c)).toBe(true);

    const diff = diffPreset(c, "ugc");
    expect(diff.find((d) => d.path === "deliverables.postRequirementsText")).toMatchObject({ from: "My own specs", edited: true });
    expect(diff.find((d) => d.path === "contract.exclusivity")!.edited).toBe(true);
    // Untouched preset values are offered for replacement.
    expect(diff.find((d) => d.path === "contentRights.usage")!.edited).toBe(false);

    const kept = applyPreset(c, "ugc", defaultSelection(diff));
    expect(kept.type).toBe("ugc");
    expect(kept.deliverables.postRequirementsText).toBe("My own specs");
    expect(kept.contract.exclusivity).toBe("full");
    expect(kept.contentRights.usage).toBe("paid"); // unedited -> follows the new preset
    expect(kept.creatorPostsPublicly).toBe(false);
    expect(kept.deliverables.items[0].type).toBe("raw_file");
  });

  it("the user can opt in to overwriting an edit", () => {
    const c = updateField(withType("paid_partnership"), "compliance.tags", "#sponsored");
    const next = applyPreset(c, "affiliate", ["compliance.tags"]);
    expect(next.compliance.tags).toBe("#ad");
  });

  it("applying a subset leaves everything else untouched", () => {
    const c = withType("seeding");
    const next = applyPreset(c, "affiliate", ["commission.rate"]);
    expect(next.commission.rate).toBe(10);
    expect(next.features.commission).toBe(false);
    expect(next.type).toBe("affiliate"); // the type label is always stored
  });

  it("a manually enabled feature survives a switch that would not turn it on", () => {
    let c = withType("seeding");
    c = setFeature(c, "links", true); // OPT in seeding, edited by hand
    const diff = diffPreset(c, "ugc");
    const links = diff.find((d) => d.path === "features.links")!;
    expect(links.edited).toBe(true);
    expect(applyPreset(c, "ugc", defaultSelection(diff)).features.links).toBe(true);
  });

  it("preset-applied (unedited) values do not count as user edits", () => {
    expect(withType("hybrid").edited).toEqual([]);
  });

  it("only differing fields are in the diff; switching to the same preset is empty", () => {
    expect(diffPreset(withType("hybrid"), "hybrid")).toEqual([]);
  });

  it("completed steps stay completed: unrelated settings are untouched", () => {
    let c = withType("paid_partnership");
    c = updateField(c, "paidOffer.anchor", 45000);
    c = updateField(c, "contract.killFee", 5000);
    const next = applyPreset(c, "hybrid", defaultSelection(diffPreset(c, "hybrid")));
    expect(next.paidOffer.anchor).toBe(45000);
    expect(next.contract.killFee).toBe(5000);
    expect(next.features.commission).toBe(true);
  });
});
