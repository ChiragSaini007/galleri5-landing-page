"use client";
import { useEffect, useMemo, useState } from "react";
import type { BrandSettings, Campaign, CampaignType, FeatureId, Platform, Region, StepId } from "@/lib/types";
import { FEATURE_IDS } from "@/lib/types";
import { CAMPAIGN_TYPE_COPY, CUSTOM_COPY, FEATURE_LABELS, STEP_TITLES } from "@/lib/copy";
import { blankCampaign, enablePaidOfferDeps, setFeature, setName, setSlug, updateField } from "@/lib/campaign";
import { applyPreset, deepEqual, diffPreset, hasEdits, suggestedFeatures } from "@/lib/presets";
import { complianceVisible, FEATURE_HOME, isOptionalStep, resolveSteps, stepOwners, STEP_FEATURES } from "@/lib/flows";
import { canAdvance, stepStatus, validate } from "@/lib/validation";
import { defaultChannels, REGION_LABELS } from "@/lib/channels";
import { issueLinks } from "@/lib/links";
import { MOCK_BRAND, MOCK_CREATORS, MOCK_PLATFORM, seedCampaigns } from "@/lib/mock";
import { Badge, Button, cx, Dialog, EmptyState, Field, KPI, Select, Toast } from "./ui";
import { BasicsFields, PANELS, PlatformGate, type PanelProps } from "./panels";
import { CompareDialog, TypeDescription, TypePicker, TypeReminder, TypeSwitchDialog, WhichShouldIPick } from "./type-ui";
import { Review } from "./review";

const STATUS: Record<string, { icon: string; label: string; tone: string }> = {
  complete: { icon: "●", label: "Complete", tone: "text-pos" },
  needs_setup: { icon: "○", label: "Needs setup", tone: "text-neg" },
  warning: { icon: "▲", label: "Warning", tone: "text-warn" },
  off: { icon: "–", label: "Off", tone: "text-muted" },
};

export function App() {
  const [brand, setBrand] = useState<BrandSettings>(MOCK_BRAND);
  const [platform, setPlatform] = useState<Platform>(MOCK_PLATFORM);
  const [campaigns, setCampaigns] = useState<Campaign[]>(() => seedCampaigns());
  const [draft, setDraft] = useState<Campaign | null>(null);
  const [isNew, setIsNew] = useState(true);
  const [stepId, setStepId] = useState<StepId>("basics");
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"all" | "live" | "draft">("all");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [pending, setPending] = useState<CampaignType | null>(null);
  const [showCompare, setShowCompare] = useState(false);
  const [showIntegrations, setShowIntegrations] = useState(false);
  const [toast, setToast] = useState("");
  const [warning, setWarning] = useState("");

  useEffect(() => {
    try {
      const t = localStorage.getItem("g5-theme");
      if (t === "light" || t === "dark") setTheme(t);
    } catch { /* storage unavailable: stay on dark */ }
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("g5-theme", theme); } catch { /* ignore */ }
  }, [theme]);

  const takenSlugs = useMemo(() => campaigns.filter((c) => c.id !== draft?.id).map((c) => c.slug), [campaigns, draft?.id]);
  const issues = useMemo(() => (draft ? validate(draft, { platform, takenSlugs }) : []), [draft, platform, takenSlugs]);

  const header = (
    <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-bg/90 px-6 py-3 backdrop-blur">
      <button className="flex items-center gap-2 text-left" onClick={() => setDraft(null)}>
        <span className="serif text-xl">Galleri5</span>
        <span className="text-xs text-muted">Campaign builder · {brand.name}</span>
      </button>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <Button onClick={() => setShowIntegrations(true)}>
          <span className={cx("mr-1.5 inline-block h-2 w-2 rounded-full", platform.connected ? "bg-pos" : "bg-warn")} aria-hidden />
          {platform.connected ? `${platform.kind === "shopify" ? "Shopify" : "Custom"} connected` : "Connect store"}
        </Button>
        <Button variant="ghost" aria-label="Toggle light and dark theme" onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}>{theme === "dark" ? "Light" : "Dark"}</Button>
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
    <Dialog title="Connect your store" onClose={() => setShowIntegrations(false)}>
      <p className="mb-3 text-sm text-muted">One platform per brand. It powers sale verification, automated discount codes and automated gifting. It is not required for Seeding, UGC or Paid Partnership unless you add Links, Discount codes or Commission.</p>
      <Field label="Platform"><Select value={platform.kind} onChange={(k) => setPlatform({ ...platform, kind: k })} options={[{ value: "shopify", label: "Shopify" }, { value: "custom", label: "Custom" }]} /></Field>
      <div className="mt-4 flex gap-2">
        <Button variant="primary" onClick={() => { setPlatform({ ...platform, connected: !platform.connected }); }}>{platform.connected ? "Disconnect" : "Connect"}</Button>
        <Button onClick={() => setShowIntegrations(false)}>Back to campaign</Button>
      </div>
    </Dialog>
  );

  // ---------- Home ----------
  const startNew = () => { setDraft(blankCampaign(brand, `c-${campaigns.length + 1}`)); setIsNew(true); setStepId("basics"); setToast(""); setWarning(""); };
  if (!draft) {
    const shown = campaigns.filter((c) => (tab === "all" || (tab === "live" ? c.launched : !c.launched)) && c.name.toLowerCase().includes(query.toLowerCase()));
    const liveCount = campaigns.filter((c) => c.launched).length;
    return (
      <div className="flex min-h-screen flex-col">
        {header}
        <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 p-6">
          {toast && <Toast onClose={() => setToast("")}>{toast}</Toast>}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-4xl">Campaigns</h1>
              <p className="mt-1 text-sm text-muted">Pick a campaign to edit, or start a new one in about five guided steps.</p>
            </div>
            <Button variant="primary" onClick={startNew}>New campaign</Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <KPI label="Campaigns" value={campaigns.length} />
            <KPI label="Live" value={liveCount} />
            <KPI label="Drafts" value={campaigns.length - liveCount} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(["all", "live", "draft"] as const).map((t) => (
              <Button key={t} variant={tab === t ? "primary" : "secondary"} onClick={() => setTab(t)} className="capitalize">{t}</Button>
            ))}
            <input className="ml-auto w-56 rounded-[10px] border border-line bg-surface-2 px-3 py-2 text-sm" placeholder="Search campaigns" aria-label="Search campaigns" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="space-y-2">
            {shown.map((c) => (
              <button key={c.id} className="flex w-full items-center justify-between rounded-[14px] border border-line bg-surface p-4 text-left transition hover:border-line-strong" onClick={() => { setDraft(structuredClone(c)); setIsNew(false); setStepId("basics"); setToast(""); setWarning(""); }}>
                <div>
                  <div className="font-semibold">{c.name}</div>
                  <div className="text-xs text-muted">/{c.slug}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={c.type === "custom" ? "neutral" : "info"}>{c.type === "custom" ? CUSTOM_COPY.name : CAMPAIGN_TYPE_COPY[c.type].name}</Badge>
                  <Badge tone={c.launched ? "good" : "neutral"}>{c.launched ? "Live" : "Draft"}</Badge>
                </div>
              </button>
            ))}
            {shown.length === 0 && (
              <EmptyState title="No campaigns here yet" action={<Button variant="primary" onClick={startNew}>Create your first campaign</Button>}>
                {query ? "Nothing matches your search." : "Start with a campaign type and we'll set up sensible defaults."}
              </EmptyState>
            )}
            {shown.length > 0 && (
              <button onClick={startNew} className="w-full rounded-[14px] border border-dashed border-line-strong p-4 text-sm text-muted transition hover:text-fg">+ Create a new campaign</button>
            )}
          </div>
        </main>
        {integrations}
      </div>
    );
  }

  // ---------- Builder ----------
  // The type's own flow, then every feature it doesn't use as an optional step before Review.
  const flow = resolveSteps(draft);
  const extras = FEATURE_IDS
    .filter((f) => !draft.features[f] && !(f === "compliance" && !complianceVisible(draft)))
    .filter((f) => !flow.some((s) => STEP_FEATURES[s].includes(f)))
    .map((f) => FEATURE_HOME[f])
    .filter((s, i, a) => !flow.includes(s) && a.indexOf(s) === i);
  const steps: StepId[] = [...flow.filter((s) => s !== "review"), ...extras, "review"];
  const optionalHere = (s: StepId) => isOptionalStep(draft, s) || extras.includes(s) || (STEP_FEATURES[s].length > 0 && !STEP_FEATURES[s].some((f) => draft.features[f]));
  const current: StepId = steps.includes(stepId) ? stepId : "basics";
  const idx = steps.indexOf(current);
  const status = (s: StepId) => stepStatus(draft, s, issues, platform);

  const set = (path: string, value: unknown) => setDraft((d) => (d ? updateField(d, path, value) : d));
  const goto = (id: StepId) => { setStepId(id); setWarning(""); };

  function requestType(t: CampaignType) {
    if (!draft || t === draft.type) return;
    const diff = diffPreset(draft, t);
    // A pristine, unlaunched form has nothing to lose, so apply directly. Otherwise ask first.
    if ((!hasEdits(draft) && !draft.launched) || diff.length === 0) setDraft(applyPreset(draft, t));
    else setPending(t);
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

  const basicsBlock = (
    <div className="space-y-6">
      <TypePicker selected={draft.type} onPick={requestType} onCompare={() => setShowCompare(true)} />
      {draft.type !== "custom" && <TypeDescription type={draft.type} />}
      <details className="rounded-[14px] border border-line p-4" open={isNew && !hasEdits(draft)}>
        <summary className="cursor-pointer text-sm font-semibold text-accent">Not sure which to pick?</summary>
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

  const canGo = canAdvance(draft, current, issues, platform);

  function next() {
    if (canGo) return goto(steps[idx + 1]);
    const owners = stepOwners(current);
    const msgs = issues.filter((i) => i.severity === "hard" && i.owners.some((o) => owners.includes(o))).map((i) => i.message);
    setWarning(msgs.length ? `Before you continue: ${msgs.join(" · ")}` : "Finish the highlighted items above to continue.");
  }

  return (
    <div className="flex min-h-screen flex-col">
      {header}
      <div className="mx-auto w-full max-w-5xl flex-1 space-y-6 p-6">
        <div className="space-y-4">
          <div className="text-xs text-muted">
            <button className="hover:text-fg" onClick={() => setDraft(null)}>Campaigns</button> / {isNew ? "New campaign" : draft.name}
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs text-muted">
              <span>Step {idx + 1} of {steps.length}{optionalHere(current) && current !== "review" ? " · optional" : ""}</span>
              <span>{CAMPAIGN_TYPE_COPY[draft.type as Exclude<CampaignType, "custom">]?.name ?? CUSTOM_COPY.name} flow</span>
            </div>
            <div className="h-1 rounded-full bg-surface-3"><div className="h-1 rounded-full bg-accent transition-all" style={{ width: `${((idx + 1) / steps.length) * 100}%` }} /></div>
          </div>
          <details className="text-xs">
            <summary className="cursor-pointer text-muted hover:text-fg">All steps</summary>
            <nav aria-label="Steps" className="mt-2 flex flex-wrap gap-1.5">
              {steps.map((s, i) => {
                const st = STATUS[status(s)];
                return (
                  <button key={s} data-testid={`step-${s}`} onClick={() => goto(s)} className={cx("flex items-center gap-1.5 rounded-full border px-3 py-1", s === current ? "border-accent bg-accent/10 font-semibold" : "border-line text-muted hover:text-fg")}>
                    <span className={st.tone} title={st.label}>{st.icon}<span className="sr-only"> {st.label}</span></span>
                    {i + 1}. {STEP_TITLES[s]}{optionalHere(s) && s !== "review" && <span className="text-muted"> (optional)</span>}
                  </button>
                );
              })}
            </nav>
          </details>
        </div>

        <main className="min-w-0 space-y-4">
          <div>
            <h1 className="text-4xl">{STEP_TITLES[current]}{optionalHere(current) && current !== "review" && <span className="ml-2 text-sm text-muted">(optional)</span>}</h1>
            <TypeReminder type={draft.type} />
          </div>
          {stepBody(current)}
          {warning && <Toast tone="warn" onClose={() => setWarning("")}>{warning}</Toast>}
          {current !== "review" ? (
            <div className="flex justify-between border-t border-line pt-4">
              <Button disabled={idx === 0} onClick={() => goto(steps[idx - 1])}>Back</Button>
              <Button variant="primary" onClick={next}>{optionalHere(current) ? "Next (or skip)" : "Next"}</Button>
            </div>
          ) : (
            <Button onClick={() => goto(steps[idx - 1])}>Back</Button>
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
