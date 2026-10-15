"use client";
import type { ReactNode } from "react";
import type { Campaign, FeatureId, Issue, Platform } from "@/lib/types";
import { FEATURE_LABELS } from "@/lib/copy";
import { CURRENCIES, currencySymbol, formatMoney } from "@/lib/currency";
import { CHANNEL_OPTIONS, parseChannels } from "@/lib/channels";
import { effectiveUtmCampaign } from "@/lib/links";
import { hasCatalog, PAID_OFFER_MESSAGE } from "@/lib/validation";
import { MOCK_CATALOG } from "@/lib/mock";
import { needsPlatformPrompt } from "@/lib/flows";
import { Badge, Button, Card, Check, Field, NumberInput, Notice, Select, TextArea, TextInput } from "./ui";

export interface PanelProps {
  c: Campaign;
  set: (path: string, value: unknown) => void;
  setFeature: (f: FeatureId, on: boolean) => void;
  issues: Issue[];
  platform: Platform;
  openIntegrations: () => void;
  enableDeps: () => void;
}

/** Wraps a feature in its on/off switch and shows the issues that belong to it. */
function FeaturePanel({
  f, p, title, intro, children,
}: { f: FeatureId; p: PanelProps; title?: string; intro?: ReactNode; children: ReactNode }) {
  const on = p.c.features[f];
  const mine = p.issues.filter((i) => i.owners.includes(f));
  if (!on) {
    return (
      <Card>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="serif text-lg">{title ?? FEATURE_LABELS[f]} <span className="text-sm text-muted">(optional)</span></h3>
            <p className="mt-0.5 text-sm text-muted">{intro ?? "Not part of this campaign. Add it if you want it, or just continue."}</p>
          </div>
          <Button onClick={() => p.setFeature(f, true)} aria-label={`Add ${FEATURE_LABELS[f]}`}>+ Add</Button>
        </div>
      </Card>
    );
  }
  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="serif text-lg">{title ?? FEATURE_LABELS[f]}</h3>
          {intro && <p className="mt-0.5 text-sm text-muted">{intro}</p>}
        </div>
        <Button variant="ghost" onClick={() => p.setFeature(f, false)} aria-label={`Remove ${FEATURE_LABELS[f]}`}>Remove</Button>
      </div>
      <div className="mt-4 space-y-4">
        {mine.map((i) => (
          <Notice key={i.id + i.message} tone={i.severity === "hard" ? "bad" : "warn"}>{i.message}</Notice>
        ))}
        {children}
      </div>
    </Card>
  );
}

export function PlatformPrompt({ p }: { p: PanelProps }) {
  if (p.platform.connected || !needsPlatformPrompt(p.c)) return null;
  return (
    <Notice tone="info">
      <b>No store platform connected.</b> A platform (Shopify or Custom) verifies sales for Commission and can create discount codes automatically.{" "}
      <button className="font-medium underline" onClick={p.openIntegrations}>Connect your store</button>
    </Notice>
  );
}

const money = (c: Campaign, n: number | null) => (n === null ? "" : formatMoney(n, c.currency));

export function PlatformGate({ p }: { p: PanelProps }) {
  const mine = p.issues.filter((i) => i.owners.includes("platform"));
  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Platform gate</h3>
        <Badge tone={p.platform.connected ? "good" : "bad"}>{p.platform.connected ? `${p.platform.kind === "shopify" ? "Shopify" : "Custom"} connected` : "Not connected"}</Badge>
      </div>
      <p className="mt-1 text-sm text-muted">
        Commission needs one store platform per brand to verify sales. It also powers automated discount codes and gifting catalogs.
      </p>
      <div className="mt-4 space-y-3">
        {mine.map((i) => <Notice key={i.message} tone="bad">{i.message}</Notice>)}
        {!p.platform.connected && (
          <Button variant="primary" onClick={p.openIntegrations}>Connect your store</Button>
        )}
        <p className="text-xs text-muted">Your campaign form stays as it is while you connect. (Prototype: this opens a mock connection dialog.)</p>
      </div>
    </Card>
  );
}

export function BasicsFields({ p, onName, onSlug }: { p: PanelProps; onName: (v: string) => void; onSlug: (v: string) => void }) {
  const { c } = p;
  const mine = p.issues.filter((i) => i.owners.includes("basics"));
  return (
    <Card className="space-y-4">
      {mine.map((i) => <Notice key={i.message} tone={i.severity === "hard" ? "bad" : "warn"}>{i.message}</Notice>)}
      <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
        <Field label="Campaign name" need hint={c.launched ? "Renaming changes the display name only. The slug and issued links stay as they are." : undefined}>
          <TextInput value={c.name} maxLength={80} placeholder="e.g. Diwali Glow Launch" onChange={(e) => onName(e.target.value)} />
        </Field>
        <Field label="Currency">
          <Select value={c.currency} onChange={(v) => p.set("currency", v)} options={(Object.keys(CURRENCIES) as (keyof typeof CURRENCIES)[]).map((k) => ({ value: k, label: CURRENCIES[k].label }))} />
        </Field>
      </div>
      <details className="group">
        <summary className="cursor-pointer text-sm font-medium text-accent">More details</summary>
        <div className="mt-4 space-y-4">
          <Field label="Slug" need hint={c.launched ? "Locked after launch: it is stamped into issued links." : "Auto-generated from the name."}>
            <TextInput value={c.slug} disabled={c.launched} onChange={(e) => onSlug(e.target.value)} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Product or collection"><TextInput value={c.productRef} placeholder="Hydra Serum" onChange={(e) => p.set("productRef", e.target.value)} /></Field>
            <Field label="Start date"><TextInput type="date" value={c.startDate} onChange={(e) => p.set("startDate", e.target.value)} /></Field>
            <Field label="End date"><TextInput type="date" value={c.endDate} onChange={(e) => p.set("endDate", e.target.value)} /></Field>
          </div>
          <Check checked={c.creatorPostsPublicly} onChange={(v) => p.set("creatorPostsPublicly", v)} label="Creator posts publicly" hint="Turn off for UGC. Compliance then becomes optional." />
          <Field label="Internal notes" hint="Never shown to creators."><TextArea value={c.notes} onChange={(e) => p.set("notes", e.target.value)} /></Field>
          {c.launched && (
            <div className="rounded-md bg-surface-2 p-3 text-xs">
              <div className="mb-1 font-medium">Issued links ({c.issuedLinks.length}) keep their stamped slug</div>
              {c.issuedLinks.map((l) => <div key={l.creatorId} className="break-all font-mono text-muted">{l.url}</div>)}
            </div>
          )}
        </div>
      </details>
    </Card>
  );
}

function GiftingPanel(p: PanelProps) {
  const { c } = p;
  const g = c.gifting;
  return (
    <FeaturePanel f="gifting" p={p} intro="Send product or store credit to creators.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Gift type" need>
          <Select value={g.giftType} onChange={(v) => p.set("gifting.giftType", v)} options={[{ value: "products", label: "Products" }, { value: "store_credit", label: "Store credit" }]} />
        </Field>
        <Field label="Products per creator" need hint={g.productsPerCreator >= 2 ? "Creators choose which products they get." : undefined}>
          <NumberInput min={1} value={g.productsPerCreator} onChange={(v) => p.set("gifting.productsPerCreator", v ?? 1)} />
        </Field>
      </div>
      <Field label="Product catalog" need>
        <Select
          value={g.catalog.source ?? ("" as never)}
          onChange={(v) => p.set("gifting.catalog", { ...g.catalog, source: v || null })}
          options={[
            { value: "" as never, label: "Choose a source" },
            { value: "shopify", label: "Shopify" },
            { value: "custom_api", label: "Custom API" },
            { value: "manual", label: "Add manually" },
          ]}
        />
      </Field>
      {g.catalog.source === "manual" && (
        <div className="space-y-2">
          {g.catalog.items.map((it, i) => (
            <div key={i} className="flex items-center gap-2">
              <TextInput value={it} onChange={(e) => p.set("gifting.catalog", { ...g.catalog, items: g.catalog.items.map((x, j) => (j === i ? e.target.value : x)) })} />
              <Button onClick={() => p.set("gifting.catalog", { ...g.catalog, items: g.catalog.items.filter((_, j) => j !== i) })}>Remove</Button>
            </div>
          ))}
          <Button onClick={() => p.set("gifting.catalog", { ...g.catalog, items: [...g.catalog.items, `Product ${g.catalog.items.length + 1}`] })}>Add product</Button>
        </div>
      )}
      {(g.catalog.source === "shopify" || g.catalog.source === "custom_api") &&
        (p.platform.connected ? (
          <p className="text-sm text-muted">Synced from your store: {MOCK_CATALOG.join(", ")}.</p>
        ) : (
          <Notice tone="info">Connect a platform to sync a catalog, or add products manually. <button className="underline" onClick={p.openIntegrations}>Open Integrations</button></Notice>
        ))}
      {hasCatalog(c, p.platform) && <Badge tone="good">Catalog ready</Badge>}
      <Check checked={g.recurring} onChange={(v) => p.set("gifting.recurring", v)} label="Recurring gifts" />
    </FeaturePanel>
  );
}

function PaidOfferPanel(p: PanelProps) {
  const { c } = p;
  const depsMissing = p.issues.some((i) => i.id === "paid-offer-deps");
  return (
    <FeaturePanel f="paidOffer" p={p} intro="The flat fee you offer. Creators can counter if Negotiation is on.">
      <Field label={`Anchor amount (${currencySymbol(c.currency)})`} hint={c.paidOffer.anchor !== null ? `Shown to creators as ${money(c, c.paidOffer.anchor)}` : "Optional"}>
        <NumberInput min={0} value={c.paidOffer.anchor} onChange={(v) => p.set("paidOffer.anchor", v)} />
      </Field>
      <p className="text-xs text-muted">{PAID_OFFER_MESSAGE}</p>
      {depsMissing && <Button onClick={p.enableDeps}>Turn on Deliverables, Compliance and Contract</Button>}
    </FeaturePanel>
  );
}

function NegotiationPanel(p: PanelProps) {
  return (
    <FeaturePanel f="negotiation" p={p} intro="Creators can counter any term. You review each counter (Gia, the AI assistant, helps revise the offer) and send it back.">
      <p className="text-sm text-muted">No settings. This is a toggle only.</p>
    </FeaturePanel>
  );
}

function CommissionPanel(p: PanelProps) {
  const { c } = p;
  const m = c.commission;
  return (
    <FeaturePanel f="commission" p={p} intro="Paid on verified sales, after the payout hold. Flat fees are never held.">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Commission type" need>
          <Select value={m.kind} onChange={(v) => p.set("commission.kind", v)} options={[{ value: "percent", label: "% of sale" }, { value: "fixed", label: "Fixed per sale" }]} />
        </Field>
        <Field label={m.kind === "percent" ? "Rate (0 to 100 %)" : `Amount per sale (${currencySymbol(c.currency)})`} need>
          <NumberInput min={0} max={m.kind === "percent" ? 100 : undefined} value={m.rate} onChange={(v) => p.set("commission.rate", v ?? NaN)} />
        </Field>
        <Field term="payoutHold" label="Payout hold (days)" need hint="Minimum 30. Applies to commission only.">
          <NumberInput min={30} value={m.payoutHoldDays} onChange={(v) => p.set("commission.payoutHoldDays", v ?? NaN)} />
        </Field>
      </div>
      {c.type === "hybrid" && <PayoutClocks c={c} />}
    </FeaturePanel>
  );
}

/** The two separate payout clocks that make Hybrid different. */
export function PayoutClocks({ c }: { c: Campaign }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2" data-testid="payout-clocks">
      <div className="rounded-lg border border-accent/40 p-3">
        <div className="text-xs font-semibold uppercase text-accent">Clock 1 · Flat fee</div>
        <div className="mt-1 text-sm">Released on deliverable approval{c.paidOffer.anchor !== null ? ` (${money(c, c.paidOffer.anchor)})` : ""}. No hold.</div>
      </div>
      <div className="rounded-lg border border-pos/40 p-3">
        <div className="text-xs font-semibold uppercase text-pos">Clock 2 · Commission</div>
        <div className="mt-1 text-sm">Released {c.commission.payoutHoldDays} days after each verified sale.</div>
      </div>
    </div>
  );
}

function LinksPanel(p: PanelProps) {
  const { c } = p;
  const l = c.links;
  return (
    <FeaturePanel f="links" p={p} intro="Tracked links per creator. Parameters are stamped into newly issued links only.">
      <PlatformPrompt p={p} />
      <Check checked={l.deepLinks} onChange={(v) => p.set("links.deepLinks", v)} label="Deep links" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field term="attributionWindow" label="Attribution window (days after click)" need><NumberInput min={1} value={l.attributionWindowDays} onChange={(v) => p.set("links.attributionWindowDays", v ?? 90)} /></Field>
        <Field label="Credited to"><TextInput readOnly value="Most recent link clicked" /></Field>
      </div>
      <details>
        <summary className="cursor-pointer text-sm font-medium text-accent">Advanced: UTM and custom parameters</summary>
        <div className="mt-3 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="utm_source"><TextInput value={l.utm.source} onChange={(e) => p.set("links.utm.source", e.target.value)} /></Field>
        <Field label="utm_medium"><TextInput value={l.utm.medium} onChange={(e) => p.set("links.utm.medium", e.target.value)} /></Field>
        <Field label="utm_campaign" hint="Blank uses the campaign slug."><TextInput value={l.utm.campaign} placeholder={c.slug || "campaign-slug"} onChange={(e) => p.set("links.utm.campaign", e.target.value)} /></Field>
        <Field label="utm_term"><TextInput value={l.utm.term} onChange={(e) => p.set("links.utm.term", e.target.value)} /></Field>
        <Field label="utm_content"><TextInput value={l.utm.content} onChange={(e) => p.set("links.utm.content", e.target.value)} /></Field>
      </div>
      <div className="space-y-2">
        <div className="text-xs font-medium">Custom parameters</div>
        <div className="text-xs text-muted">Tokens: {"{creatorId} {campaignId} {campaignName} {affiliateToken} {attributionWindow}"}</div>
        {l.customParams.map((cp, i) => (
          <div key={cp.id} className="flex gap-2">
            <TextInput placeholder="key" value={cp.key} onChange={(e) => p.set("links.customParams", l.customParams.map((x, j) => (j === i ? { ...x, key: e.target.value } : x)))} />
            <TextInput placeholder="value or token" value={cp.value} onChange={(e) => p.set("links.customParams", l.customParams.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
            <Button onClick={() => p.set("links.customParams", l.customParams.filter((_, j) => j !== i))}>Remove</Button>
          </div>
        ))}
        <Button onClick={() => p.set("links.customParams", [...l.customParams, { id: `p-${l.customParams.length + 1}`, key: "", value: "" }])}>Add parameter</Button>
      </div>
      <p className="break-all rounded bg-surface-2 p-2 font-mono text-xs text-muted">…?utm_medium={l.utm.medium}&utm_campaign={effectiveUtmCampaign(c) || "(slug)"}</p>
        </div>
      </details>
    </FeaturePanel>
  );
}

function DiscountPanel(p: PanelProps) {
  const d = p.c.discountCodes;
  return (
    <FeaturePanel f="discountCodes" p={p} intro="A code per creator that credits their sales.">
      <PlatformPrompt p={p} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Discount (% off, 0 to 100)" need><NumberInput min={0} max={100} value={d.percentOff} onChange={(v) => p.set("discountCodes.percentOff", v ?? NaN)} /></Field>
        <Field label="Code creation" need={"recommended"}>
          <Select
            value={d.creation ?? ("" as never)}
            onChange={(v) => p.set("discountCodes.creation", v || null)}
            options={[
              { value: "" as never, label: "Choose a method" },
              { value: "platform", label: "Created by the store via the platform" },
              { value: "manual", label: "Entered manually at creator approval" },
            ]}
          />
        </Field>
      </div>
      <Check checked={d.stacking} onChange={(v) => p.set("discountCodes.stacking", v)} label="Allow stacking with other discounts" />
    </FeaturePanel>
  );
}

const DELIVERABLE_TYPES = [
  { value: "raw_file", label: "Raw file (not posted)" },
  { value: "ig_reel", label: "Instagram Reel" },
  { value: "ig_story", label: "Instagram Story" },
  { value: "ig_post", label: "Instagram post" },
  { value: "yt_video", label: "YouTube video" },
  { value: "tiktok_video", label: "TikTok video" },
] as const;

function DeliverablesPanel(p: PanelProps) {
  const { c } = p;
  const d = c.deliverables;
  const items = d.items;
  const upd = (i: number, patch: object) => p.set("deliverables.items", items.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <FeaturePanel f="deliverables" p={p} intro={c.creatorPostsPublicly ? "What creators owe you, and by when." : "Creators hand over raw files and don't post."}>
      <div className="space-y-2">
        {items.map((it, i) => (
          <div key={it.id} className="grid items-end gap-2 sm:grid-cols-[1fr_80px_1fr_auto]">
            <Field label="Type" need><Select value={it.type} onChange={(v) => upd(i, { type: v })} options={[...DELIVERABLE_TYPES]} /></Field>
            <Field label="Qty" need><NumberInput min={1} value={it.quantity} onChange={(v) => upd(i, { quantity: v ?? 1 })} /></Field>
            <Field label="Deadline" need={"recommended"} hint={!it.deadline ? "Needs a deadline" : undefined}><TextInput type="date" value={it.deadline} onChange={(e) => upd(i, { deadline: e.target.value })} /></Field>
            <Button onClick={() => p.set("deliverables.items", items.filter((_, j) => j !== i))}>Remove</Button>
          </div>
        ))}
        <Button onClick={() => p.set("deliverables.items", [...items, { id: `d-${items.length + 1}`, type: c.creatorPostsPublicly ? "ig_reel" : "raw_file", quantity: 1, deadline: "" }])}>Add deliverable</Button>
      </div>
      {c.creatorPostsPublicly && (
        <div className="space-y-3">
          <Check checked={d.creatorChoice} onChange={(v) => p.set("deliverables.creatorChoice", v)} label="Creator choice" hint="Creators pick the format that suits them." />
          <Field label="Campaign hashtags"><TextInput value={d.hashtags} placeholder="#hydraserum, #glow" onChange={(e) => p.set("deliverables.hashtags", e.target.value)} /></Field>
        </div>
      )}
      <Field label="Post requirements" hint={c.creatorPostsPublicly ? undefined : "File specs: aspect ratio, length, hook, no watermark."}>
        <TextArea value={d.postRequirementsText} onChange={(e) => p.set("deliverables.postRequirementsText", e.target.value)} />
      </Field>
      <Field label="Who checks" need><Select value={d.postRequirementsCheck} onChange={(v) => p.set("deliverables.postRequirementsCheck", v)} options={[{ value: "brand", label: "Brand reviews" }, { value: "ai", label: "AI check, then brand" }]} /></Field>
    </FeaturePanel>
  );
}

function ChannelsInput({ p }: { p: PanelProps }) {
  const ch = p.c.contentRights.channels;
  const extras = ch.filter((x) => !CHANNEL_OPTIONS.includes(x));
  return (
    <div className="space-y-2">
      <div className="text-xs font-medium">Channels</div>
      <div className="flex flex-wrap gap-3">
        {[...CHANNEL_OPTIONS, ...extras].map((o) => (
          <Check key={o} label={o} checked={ch.includes(o)} onChange={(v) => p.set("contentRights.channels", v ? [...ch, o] : ch.filter((x) => x !== o))} />
        ))}
      </div>
      <Field label="Or type channels, comma separated">
        <TextInput key={ch.join(",")} defaultValue={ch.join(", ")} onBlur={(e) => p.set("contentRights.channels", parseChannels(e.target.value))} placeholder="your site, your ad accounts" />
      </Field>
    </div>
  );
}

function RightsPanel(p: PanelProps) {
  const { c } = p;
  const r = c.contentRights;
  return (
    <FeaturePanel f="contentRights" p={p} intro="What you can do with the content, where, and for how long.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Usage" need><Select value={r.usage} onChange={(v) => p.set("contentRights.usage", v)} options={[{ value: "organic", label: "Organic only" }, { value: "paid", label: "Paid ads" }, { value: "both", label: "Both" }]} /></Field>
        <Field term="licence" label="Licence" need><Select value={r.licence} onChange={(v) => p.set("contentRights.licence", v)} options={[{ value: "none", label: "None" }, { value: "limited", label: "Limited" }, { value: "full_buyout", label: "Full buyout" }]} /></Field>
        <Field label="Duration" need>
          <Select value={r.duration.mode} onChange={(v) => p.set("contentRights.duration", { ...r.duration, mode: v })} options={[{ value: "period", label: "A set period" }, { value: "forever", label: "Forever" }]} />
        </Field>
        {r.duration.mode === "period" && (
          <Field label="Period">
            <div className="flex gap-2">
              <NumberInput min={1} value={r.duration.n} onChange={(v) => p.set("contentRights.duration", { ...r.duration, n: v ?? 1 })} />
              <Select value={r.duration.unit} onChange={(v) => p.set("contentRights.duration", { ...r.duration, unit: v })} options={[{ value: "days", label: "days" }, { value: "months", label: "months" }, { value: "years", label: "years" }]} />
            </div>
          </Field>
        )}
        <Field label="Territory" hint="Blank means worldwide."><TextInput value={r.territory} onChange={(e) => p.set("contentRights.territory", e.target.value)} /></Field>
      </div>
      <ChannelsInput p={p} />
      {r.usage !== "organic" && (
        <div className="space-y-3 rounded-lg border border-line p-3">
          <div className="text-xs font-semibold uppercase text-muted">Ad usage</div>
          <Check checked={r.whitelisting} onChange={(v) => p.set("contentRights.whitelisting", v)} label="Whitelisting / partnership-ad access" hint="Lets you run ads from the creator's handle. See the glossary: whitelisting." />
          <Field label={`Ad spend cap (${currencySymbol(c.currency)}, optional)`}><NumberInput min={0} value={r.adSpendCap} onChange={(v) => p.set("contentRights.adSpendCap", v)} /></Field>
        </div>
      )}
    </FeaturePanel>
  );
}

function CompliancePanel(p: PanelProps) {
  const { c } = p;
  const posts = c.creatorPostsPublicly;
  return (
    <FeaturePanel f="compliance" p={p} intro={posts ? "Disclosure rules for public posts." : "Optional: creators don't post, so no disclosure is required."}>
      <Field label="Disclosure tags (comma separated)" need={posts} hint={posts ? "At least one while Compliance is on." : undefined}>
        <TextInput value={c.compliance.tags} placeholder="#ad, #gifted" onChange={(e) => p.set("compliance.tags", e.target.value)} />
      </Field>
      {posts && (
        <Field label="Where it must appear" need>
          <Select value={c.compliance.placement} onChange={(v) => p.set("compliance.placement", v)} options={[{ value: "caption", label: "Caption" }, { value: "on_screen", label: "On screen" }, { value: "both", label: "Both" }]} />
        </Field>
      )}
      <Field label="Other requirements (one per line)"><TextArea value={c.compliance.other} onChange={(e) => p.set("compliance.other", e.target.value)} /></Field>
    </FeaturePanel>
  );
}

function ContractPanel(p: PanelProps) {
  const { c } = p;
  return (
    <FeaturePanel f="contract" p={p} intro="Terms both sides agree to once the creator accepts.">
      <Field label={`Kill fee (${currencySymbol(c.currency)})`} hint={c.contract.killFee !== null ? `Paid to the creator if you cancel after acceptance: ${money(c, c.contract.killFee)}` : "Blank means none."}>
        <NumberInput min={0} value={c.contract.killFee} onChange={(v) => p.set("contract.killFee", v)} />
      </Field>
      <Field term="exclusivity" label="Exclusivity" need><Select value={c.contract.exclusivity} onChange={(v) => p.set("contract.exclusivity", v)} options={[{ value: "none", label: "None" }, { value: "category", label: "Within category" }, { value: "full", label: "Full" }]} /></Field>
    </FeaturePanel>
  );
}

function RecruitmentPanel(p: PanelProps) {
  const items = p.c.recruitment.items;
  const upd = (i: number, patch: object) => p.set("recruitment.items", items.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <FeaturePanel f="recruitment" p={p} intro="Starts when the campaign goes live.">
      {items.map((r, i) => (
        <div key={r.id} className="grid items-end gap-2 sm:grid-cols-[1fr_1fr_90px_auto]">
          <Field label="Name" need><TextInput value={r.name} onChange={(e) => upd(i, { name: e.target.value })} /></Field>
          <Field label="Audience"><TextInput value={r.audience} onChange={(e) => upd(i, { audience: e.target.value })} /></Field>
          <Field label="Per day" need><NumberInput min={1} value={r.pacePerDay} onChange={(v) => upd(i, { pacePerDay: v ?? 1 })} /></Field>
          <div className="flex items-center gap-2"><Badge>{r.status}</Badge><Button onClick={() => p.set("recruitment.items", items.filter((_, j) => j !== i))}>Remove</Button></div>
        </div>
      ))}
      <Button onClick={() => p.set("recruitment.items", [...items, { id: `r-${items.length + 1}`, name: `Recruitment ${items.length + 1}`, audience: "", pacePerDay: 5, status: "Draft" }])}>Add recruitment</Button>
    </FeaturePanel>
  );
}

function EligibilityPanel(p: PanelProps) {
  const e = p.c.eligibility;
  const ugc = p.c.type === "ugc";
  return (
    <FeaturePanel f="eligibility" p={p} intro="Applies to every applicant, including inbound.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Minimum age"><NumberInput min={13} value={e.minAge} onChange={(v) => p.set("eligibility.minAge", v)} /></Field>
        <Field label="Location"><TextInput value={e.location} placeholder="India" onChange={(ev) => p.set("eligibility.location", ev.target.value)} /></Field>
        {!ugc && (
          <>
            <Field label="Minimum followers"><NumberInput min={0} value={e.minFollowers} onChange={(v) => p.set("eligibility.minFollowers", v)} /></Field>
            <Field label="Maximum followers"><NumberInput min={0} value={e.maxFollowers} onChange={(v) => p.set("eligibility.maxFollowers", v)} /></Field>
            <Field label="Minimum engagement (%)"><NumberInput min={0} max={100} value={e.minEngagement} onChange={(v) => p.set("eligibility.minEngagement", v)} /></Field>
          </>
        )}
      </div>
      <Field label={ugc ? "Portfolio and skill requirement" : "Social profile requirement"}><TextArea value={e.profile} onChange={(ev) => p.set("eligibility.profile", ev.target.value)} /></Field>
    </FeaturePanel>
  );
}

function BriefPanel(p: PanelProps) {
  const exec = (cmd: string) => document.execCommand(cmd);
  return (
    <FeaturePanel f="creativeBrief" p={p} intro="Tell creators what to make.">
      <div className="flex gap-1">
        {[["bold", "B"], ["italic", "I"], ["insertUnorderedList", "• List"], ["insertOrderedList", "1. List"]].map(([cmd, label]) => (
          <Button key={cmd} onMouseDown={(e) => e.preventDefault()} onClick={() => exec(cmd)}>{label}</Button>
        ))}
      </div>
      <div
        key={p.c.id + p.c.type}
        contentEditable
        suppressContentEditableWarning
        className="min-h-32 rounded-md border border-line p-3 text-sm focus:outline-none [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
        onBlur={(e) => p.set("creativeBrief.html", e.currentTarget.innerHTML)}
        dangerouslySetInnerHTML={{ __html: p.c.creativeBrief.html }}
      />
    </FeaturePanel>
  );
}

export const PANELS: Record<FeatureId, (p: PanelProps) => ReactNode> = {
  gifting: GiftingPanel,
  paidOffer: PaidOfferPanel,
  commission: CommissionPanel,
  links: LinksPanel,
  discountCodes: DiscountPanel,
  deliverables: DeliverablesPanel,
  contentRights: RightsPanel,
  compliance: CompliancePanel,
  contract: ContractPanel,
  negotiation: NegotiationPanel,
  recruitment: RecruitmentPanel,
  eligibility: EligibilityPanel,
  creativeBrief: BriefPanel,
};
