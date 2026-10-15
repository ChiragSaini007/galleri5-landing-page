import type { Campaign, FeatureId, Owner, StepId, TypeOrCustom } from "./types";
import { FEATURE_IDS } from "./types";

/** Section 3. One ordered list of step ids per type. No per-type wizards. */
export const FLOW_BY_TYPE: Record<TypeOrCustom, StepId[]> = {
  seeding: ["basics", "gifting", "compliance", "brief", "audience", "tracking", "review"],
  ugc: ["basics", "offer", "deliverables", "rights", "contract", "compliance", "brief", "audience", "gifting", "review"],
  paid_partnership: [
    "basics", "offer", "deliverables", "rights", "compliance", "contract", "eligibility", "brief",
    "recruitment", "gifting", "tracking", "review",
  ],
  affiliate: [
    "basics", "platform", "commission", "attribution", "discounts", "compliance", "eligibility", "brief",
    "recruitment", "deliverables", "gifting", "negotiation", "review",
  ],
  hybrid: [
    "basics", "platform", "offer", "commission", "deliverables", "rights", "compliance", "contract",
    "tracking", "gifting", "eligibility", "brief", "recruitment", "review",
  ],
  // Custom has no preset flow: its steps come entirely from the enabled features.
  custom: ["basics", "review"],
};

/** Steps tagged (optional): can be skipped without being valid. */
export const OPTIONAL_STEPS: Record<TypeOrCustom, StepId[]> = {
  seeding: ["tracking"],
  ugc: ["gifting"],
  paid_partnership: ["gifting", "tracking"],
  affiliate: ["deliverables", "gifting", "negotiation"],
  hybrid: ["gifting"],
  custom: [],
};

/** Feature panels each step renders. `platform`, `basics` and `review` are special. */
export const STEP_FEATURES: Record<StepId, FeatureId[]> = {
  basics: [],
  platform: [],
  gifting: ["gifting"],
  offer: ["paidOffer", "negotiation"],
  commission: ["commission"],
  deliverables: ["deliverables"],
  rights: ["contentRights"],
  compliance: ["compliance"],
  contract: ["contract"],
  attribution: ["links"],
  discounts: ["discountCodes"],
  tracking: ["links", "discountCodes"],
  negotiation: ["negotiation"],
  eligibility: ["eligibility"],
  brief: ["creativeBrief"],
  audience: ["recruitment", "eligibility"],
  recruitment: ["recruitment"],
  review: [],
};

/** Canonical order, used to place a step inserted by "Add feature". */
export const CANONICAL_ORDER: StepId[] = [
  "basics", "platform", "gifting", "offer", "commission", "deliverables", "rights", "compliance", "contract",
  "attribution", "discounts", "tracking", "negotiation", "eligibility", "brief", "audience", "recruitment", "review",
];

/** Where each feature lives when no flow step covers it. */
export const FEATURE_HOME: Record<FeatureId, StepId> = {
  gifting: "gifting", paidOffer: "offer", commission: "commission", links: "attribution",
  discountCodes: "discounts", deliverables: "deliverables", contentRights: "rights", compliance: "compliance",
  contract: "contract", negotiation: "offer", recruitment: "recruitment", eligibility: "eligibility",
  creativeBrief: "brief",
};

export const stepOwners = (id: StepId): Owner[] => {
  if (id === "basics") return ["basics"];
  if (id === "platform") return ["platform"];
  return STEP_FEATURES[id];
};

/** Whether the compliance panel is relevant: UGC where creators don't post makes it optional and hides it. */
export const complianceVisible = (c: Pick<Campaign, "creatorPostsPublicly">) => c.creatorPostsPublicly;

function insertInOrder(steps: StepId[], id: StepId): StepId[] {
  if (steps.includes(id)) return steps;
  const rank = CANONICAL_ORDER.indexOf(id);
  // Before the first step that canonically comes later; Review is always last.
  let at = steps.findIndex((s, i) => i > 0 && CANONICAL_ORDER.indexOf(s) > rank);
  if (at === -1) at = steps.length;
  return [...steps.slice(0, at), id, ...steps.slice(at)];
}

/**
 * The steps for a campaign: its type's flow, minus Compliance when creators don't post, plus a
 * step for any enabled feature the flow doesn't cover. Commission always brings the Platform gate.
 */
export function resolveSteps(c: Campaign): StepId[] {
  let steps = [...FLOW_BY_TYPE[c.type]];
  if (!complianceVisible(c)) steps = steps.filter((s) => s !== "compliance");
  for (const f of FEATURE_IDS) {
    if (!c.features[f]) continue;
    if (f === "compliance" && !complianceVisible(c)) continue;
    const covered = steps.some((s) => STEP_FEATURES[s].includes(f));
    if (!covered) steps = insertInOrder(steps, FEATURE_HOME[f]);
  }
  if (c.features.commission) steps = insertInOrder(steps, "platform");
  return steps;
}

export const isOptionalStep = (c: Campaign, id: StepId) => OPTIONAL_STEPS[c.type].includes(id);

/** Links, Discount codes or Commission enabled: the platform prompt applies. */
export const needsPlatformPrompt = (c: Campaign) =>
  c.features.links || c.features.discountCodes || c.features.commission;

/** The blocking Platform gate: only flows that list it, or whenever Commission is on. */
export const hasPlatformGate = (c: Campaign) => resolveSteps(c).includes("platform");

/** The handful of stages the stepper shows. Steps stay the unit of validation; stages only group them. */
export const STAGES = [
  { id: "basics", label: "Basics", steps: ["basics", "platform"] },
  { id: "offer", label: "Offer", steps: ["gifting", "offer", "commission", "negotiation"] },
  { id: "content", label: "Content & terms", steps: ["deliverables", "rights", "brief", "compliance", "contract"] },
  { id: "creators", label: "Creators", steps: ["eligibility", "audience", "recruitment"] },
  { id: "tracking", label: "Tracking", steps: ["attribution", "discounts", "tracking"] },
  { id: "review", label: "Review", steps: ["review"] },
] as const satisfies readonly { id: string; label: string; steps: readonly StepId[] }[];

export type StageGroup = { id: string; label: string; steps: StepId[] };

/** Groups a resolved step list into stages, dropping empty ones and keeping the steps' own order. */
export function groupStages(steps: StepId[]): StageGroup[] {
  return STAGES.map((s) => ({
    id: s.id,
    label: s.label,
    steps: steps.filter((st) => (s.steps as readonly StepId[]).includes(st)),
  })).filter((g) => g.steps.length > 0);
}
