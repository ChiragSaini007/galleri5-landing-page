"use client";
import { useMemo, useState } from "react";
import type { BrandSettings, Campaign, CampaignType, FeatureId, Platform, Region, StepId } from "@/lib/types";
import { FEATURE_IDS } from "@/lib/types";
import { CAMPAIGN_TYPE_COPY, CUSTOM_COPY, FEATURE_LABELS, STEP_TITLES } from "@/lib/copy";
import { blankCampaign, enablePaidOfferDeps, setFeature, setName, setSlug, updateField } from "@/lib/campaign";
import { applyPreset, deepEqual, diffPreset, hasEdits, suggestedFeatures } from "@/lib/presets";
import { FEATURE_HOME, isOptionalStep, resolveSteps, STEP_FEATURES } from "@/lib/flows";
import { canAdvance, stepStatus, validate } from "@/lib/validation";
import { defaultChannels, REGION_LABELS } from "@/lib/channels";
import { issueLinks } from "@/lib/links";
import { MOCK_BRAND, MOCK_CREATORS, MOCK_PLATFORM, seedCampaigns } from "@/lib/mock";
import { Badge, Button, cx, Dialog, Field, Select } from "./ui";
import { BasicsFields, PANELS, PlatformGate, type PanelProps } from "./panels";
import { CompareDialog, TypeDescription, TypePicker, TypeReminder, TypeSwitchDialog, WhichShouldIPick } from "./type-ui";
import { Review } from "./review";

const STATUS: Record<string, { icon: string; label: string; tone: string }> = {
  complete: { icon: "●", label: "Complete", tone: "text-emerald-600" },
  needs_setup: { icon: "○", label: "Needs setup", tone: "text-red-600" },
  warning: { icon: "▲", label: "Warning", tone: "text-amber-600" },
  off: { icon: "–", label: "Off", tone: "text-zinc-400" },
};

export function App() {
  const [brand, setBrand] = useState<BrandSettings>(MOCK_BRAND);
  const [platform, setPlatform] = useState<Platform>(MOCK_PLATFORM);
  const [campaigns, setCampaigns] = useState<Campaign[]>(() => seedCampaigns());
  const [draft, setDraft] = useState<Campaign | null>(null);
  const [isNew, setIsNew] = useState(true);
  const [stepId, setStepId] = useState<StepId>("basics");
  const [advanced, setAdvanced] = useState(false);
  const [pending, setPending] = useState<CampaignType | null>(null);
  const [showCompare, setShowCompare] = useState(false);
  const [showIntegrations, setShowIntegrations] = useState(false);
  const [toast, setToast] = useState("");

  const takenSlugs = useMemo(() => campaigns.filter((c) => c.id !== draft?.id).map((c) => c.slug), [campaigns, draft?.id]);
  const issues = useMemo(() => (draft ? validate(draft, { platform, takenSlugs }) : []), [draft, platform, takenSlugs]);

  const header = (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-white px-6 py-3 dark:border-zinc-800 dark:bg-zinc-900">
      <button className="text-left" onClick={() => setDraft(null)}>
        <div className="text-sm font-semibold">Campaign builder</div>
        <div className="text-xs text-zinc-500">{brand.name}</div>
      </button>
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <Button onClick={() => setShowIntegrations(true)}>Platform: {platform.connected ? `${platform.kind} connected` : "not connected"}</Button>
      </div>
    </header>
  );

  function changeRegion(region: Region) {
    const old = defaultChannels(brand.region);
    setBrand({ ...brand, region });
    // Only follow the region while channels are still the previous region's default.
    setDraft((d) => (d && deepEqual(d.contentRights.channels, old) ? { ...d, contentRights: { ...d.contentRights, channels: defaultChannels(region) } } : d));
  }

  const integrations = showIntegrations && (
    <Dialog title="Integrations → Platform" onClose={() => setShowIntegrations(false)}>
      <p className="mb-3 text-sm text-zinc-500">One platform per brand. It powers sale verification, automated discount codes and automated gifting. It is not required for Seeding, UGC or Paid Partnership unless you add Links, Discount codes or Commission. (Mock: no real connection.)</p>
      <Field label="Platform"><Select value={platform.kind} onChange={(k) => setPlatform({ ...platform, kind: k })} options={[{ value: "shopify", label: "Shopify" }, { value: "custom", label: "Custom" }]} /></Field>
      <div className="mt-4 flex gap-2">
        <Button variant="primary" onClick={() => { setPlatform({ ...platform, connected: !platform.connected }); }}>{platform.connected ? "Disconnect" : "Connect"}</Button>
        <Button onClick={() => setShowIntegrations(false)}>Back to campaign</Button>
      </div>
    </Dialog>
  );

  // ---------- Home ----------
  if (!draft) {
    return (
      <div className="flex min-h-screen flex-col">
        {header}
        <main className="mx-auto w-full max-w-4xl flex-1 space-y-4 p-6">
          {toast && <div className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">{toast}</div>}
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold">Campaigns</h1>
            <Button variant="primary" onClick={() => { setDraft(blankCampaign(brand, `c-${campaigns.length + 1}`)); setIsNew(true); setStepId("basics"); setAdvanced(false); setToast(""); }}>New campaign</Button>
          </div>
          <div className="space-y-2">
            {campaigns.map((c) => (
              <button key={c.id} className="flex w-full items-center justify-between rounded-xl border border-zinc-200 bg-white p-4 text-left hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900" onClick={() => { setDraft(structuredClone(c)); setIsNew(false); setStepId("basics"); setAdvanced(false); setToast(""); }}>
                <div>
                  <div className="font-medium">{c.name}</div>
                  <div className="text-xs text-zinc-500">/{c.slug}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={c.type === "custom" ? "neutral" : "info"}>{c.type === "custom" ? CUSTOM_COPY.name : CAMPAIGN_TYPE_COPY[c.type].name}</Badge>
                  <Badge tone="good">Live</Badge>
                </div>
              </button>
            ))}
          </div>
        </main>
        {integrations}
      </div>
    );
  }

  // ---------- Builder ----------
  const steps = resolveSteps(draft);
  const current: StepId = steps.includes(stepId) ? stepId : "basics";
  const idx = steps.indexOf(current);
  const status = (s: StepId) => stepStatus(draft, s, issues, platform);

  const set = (path: string, value: unknown) => setDraft((d) => (d ? updateField(d, path, value) : d));
  const goto = (id: StepId) => { setStepId(id); setAdvanced(false); };

  function requestType(t: CampaignType) {
    if (!draft || t === draft.type) return;
    const diff = diffPreset(draft, t);
    // A pristine, unlaunched form has nothing to lose, so apply directly. Otherwise ask first.
    if ((!hasEdits(draft) && !draft.launched) || diff.length === 0) setDraft(applyPreset(draft, t));
    else setPending(t);
  }

  function addFeature(f: FeatureId) {
    if (!draft) return;
    const next = setFeature(draft, f, true);
    setDraft(next);
    const nextSteps = resolveSteps(next);
    const home = nextSteps.find((s) => STEP_FEATURES[s].includes(f)) ?? FEATURE_HOME[f];
    goto(home);
  }

  function finish() {
    if (!draft) return;
    const saved: Campaign = draft.launched ? draft : { ...draft, launched: true, issuedLinks: issueLinks(draft, MOCK_CREATORS) };
    setCampaigns((list) => (list.some((c) => c.id === saved.id) ? list.map((c) => (c.id === saved.id ? saved : c)) : [...list, saved]));
    setToast(isNew ? `"${saved.name}" created and live. Recruitment has started.` : `"${saved.name}" saved.`);
    setDraft(null);
  }

  const panelProps: PanelProps = {
    c: draft, set, issues, platform,
    setFeature: (f, on) => setDraft((d) => (d ? setFeature(d, f, on) : d)),
    openIntegrations: () => setShowIntegrations(true),
    enableDeps: () => setDraft((d) => (d ? enablePaidOfferDeps(d) : d)),
  };

  const missingFeatures = FEATURE_IDS.filter((f) => !draft.features[f]);
  const suggested = draft.type === "custom" ? [] : suggestedFeatures(draft.type);
  const addable = [...missingFeatures.filter((f) => suggested.includes(f)), ...missingFeatures.filter((f) => !suggested.includes(f))];

  const basicsBlock = (
    <div className="space-y-6">
      <TypePicker selected={draft.type} onPick={requestType} onCompare={() => setShowCompare(true)} />
      {draft.type !== "custom" && (
        <details className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
          <summary className="cursor-pointer text-sm font-medium text-indigo-700 dark:text-indigo-300">About {CAMPAIGN_TYPE_COPY[draft.type].name}</summary>
          <div className="mt-3"><TypeDescription type={draft.type} /></div>
        </details>
      )}
      <details className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
        <summary className="cursor-pointer text-sm font-medium text-indigo-700 dark:text-indigo-300">Not sure which to pick?</summary>
        <div className="mt-3"><WhichShouldIPick selected={draft.type} onPick={requestType} /></div>
      </details>
      <BasicsFields p={panelProps} onName={(v) => setDraft((d) => (d ? setName(d, v, takenSlugs) : d))} onSlug={(v) => setDraft((d) => (d ? setSlug(d, v) : d))} />
    </div>
  );

  const panelsFor = (s: StepId) => STEP_FEATURES[s].map((f) => <div key={f}>{PANELS[f](panelProps)}</div>);

  const stepBody = (s: StepId) => {
    if (s === "basics") return basicsBlock;
    if (s === "platform") return <PlatformGate p={panelProps} />;
    if (s === "review") return <Review c={draft} issues={issues} platform={platform} onCreate={finish} isNew={isNew} />;
    return <div className="space-y-4">{panelsFor(s)}</div>;
  };

  return (
    <div className="flex min-h-screen flex-col">
      {header}
      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-6 p-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav aria-label="Steps" className="space-y-1 lg:sticky lg:top-4 lg:self-start">
          
          {!advanced && steps.map((s, i) => {
            const st = STATUS[status(s)];
            return (
              <button key={s} data-testid={`step-${s}`} onClick={() => goto(s)} className={cx("flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm", s === current ? "bg-indigo-50 font-medium dark:bg-indigo-950" : "hover:bg-zinc-100 dark:hover:bg-zinc-800")}>
                <span className="w-4 text-xs text-zinc-400">{i + 1}</span>
                <span className="flex-1">{STEP_TITLES[s]}{isOptionalStep(draft, s) && <span className="text-xs text-zinc-400"> (optional)</span>}</span>
                <span className={cx("text-xs", st.tone)} title={st.label}>{st.icon} <span className="sr-only">{st.label}</span></span>
              </button>
            );
          })}
          {addable.length > 0 && (
            <div className="pt-3">
              <Field label="+ Add on">
                <Select
                  value={"" as never}
                  onChange={(f: string) => f && addFeature(f as FeatureId)}
                  options={[{ value: "" as never, label: "Choose…" }, ...addable.map((f) => ({ value: f as never, label: FEATURE_LABELS[f] + (suggested.includes(f) ? " (suggested)" : "") }))]}
                />
              </Field>
            </div>
          )}
          <button className="px-3 pt-3 text-xs text-zinc-500 underline" onClick={() => setAdvanced((a) => !a)}>{advanced ? "Back to guided steps" : "Show all features"}</button>
        </nav>

        <main className="min-w-0 space-y-4">
          <div>
            <h1 className="text-xl font-semibold">{advanced ? "All features" : STEP_TITLES[current]}{!advanced && isOptionalStep(draft, current) && <span className="ml-2 text-sm font-normal text-zinc-400">(optional)</span>}</h1>
            <TypeReminder type={draft.type} />
          </div>
          {advanced ? (
            <div className="space-y-6">
              {basicsBlock}
              <PlatformGate p={panelProps} />
              {FEATURE_IDS.map((f) => <div key={f}>{PANELS[f](panelProps)}</div>)}
              <Review c={draft} issues={issues} platform={platform} onCreate={finish} isNew={isNew} />
            </div>
          ) : (
            <>
              {stepBody(current)}
              {current !== "review" && (
                <div className="flex justify-between border-t border-zinc-200 pt-4 dark:border-zinc-800">
                  <Button disabled={idx === 0} onClick={() => goto(steps[idx - 1])}>Back</Button>
                  <div className="flex items-center gap-2">
                    {!canAdvance(draft, current, issues, platform) && <span className="text-xs text-red-600">Fix the items above to continue</span>}
                    <Button variant="primary" disabled={!canAdvance(draft, current, issues, platform)} onClick={() => goto(steps[idx + 1])}>
                      {isOptionalStep(draft, current) ? "Next (or skip)" : "Next"}
                    </Button>
                  </div>
                </div>
              )}
              {current === "review" && <Button onClick={() => goto(steps[idx - 1])}>Back</Button>}
            </>
          )}
          </main>
      </div>
      {pending && (
        <TypeSwitchDialog
          c={draft}
          to={pending}
          diff={diffPreset(draft, pending)}
          onCancel={() => setPending(null)}
          onApply={(paths) => { setDraft(applyPreset(draft, pending, paths)); setPending(null); }}
        />
      )}
      {showCompare && <CompareDialog onClose={() => setShowCompare(false)} />}
      {integrations}
    </div>
  );
}
