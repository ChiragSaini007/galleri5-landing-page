"use client";
import { useState } from "react";
import type { Campaign, CampaignType, StepId, TypeOrCustom } from "@/lib/types";
import { CAMPAIGN_TYPE_COPY, CUSTOM_COPY, HELPER_ROWS, STEP_TITLES, TYPE_ORDER } from "@/lib/copy";
import type { DiffEntry } from "@/lib/presets";
import { defaultSelection } from "@/lib/presets";
import { Badge, Button, cx, Dialog } from "./ui";

export const typeReminder = (t: TypeOrCustom) => (t === "custom" ? CUSTOM_COPY.tagline : CAMPAIGN_TYPE_COPY[t].reminder);

export function TypeReminder({ type }: { type: TypeOrCustom }) {
  return <p data-testid="type-reminder" className="text-sm text-accent">{typeReminder(type)}</p>;
}

export function TypePicker({ selected, onPick, onCompare }: { selected: TypeOrCustom; onPick: (t: CampaignType) => void; onCompare: () => void }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">What kind of campaign?</h3>
        <Button variant="ghost" onClick={onCompare}>Compare types</Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {TYPE_ORDER.map((t) => {
          const k = CAMPAIGN_TYPE_COPY[t];
          const on = selected === t;
          return (
            <button
              key={t}
              type="button"
              aria-pressed={on}
              data-testid={`type-card-${t}`}
              onClick={() => onPick(t)}
              className={cx(
                "rounded-xl border p-4 text-left transition",
                on ? "border-accent bg-accent/10 ring-2 ring-accent/30" : "border-line hover:border-line-strong",
              )}
            >
              <div className="font-semibold">{k.name}</div>
              <div className="mb-2 text-sm text-muted">{k.tagline}</div>
              <div className="text-xs text-muted"><span className="font-medium">You pay:</span> {k.youPay}</div>
              <div className="text-xs text-muted"><span className="font-medium">Creator posts publicly:</span> {k.creatorPosts}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function WhichShouldIPick({ selected, onPick }: { selected: TypeOrCustom; onPick: (t: CampaignType) => void }) {
  return (
    <div className="rounded-xl border border-line">
      <div className="border-b border-line px-4 py-2 text-sm font-semibold">Which should I pick?</div>
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-muted">
          <tr><th className="px-4 py-2 font-medium">Your situation</th><th className="px-4 py-2 font-medium">Suggested type</th></tr>
        </thead>
        <tbody>
          {HELPER_ROWS.map((r) => (
            <tr
              key={r.type}
              tabIndex={0}
              role="button"
              data-testid={`helper-row-${r.type}`}
              onClick={() => onPick(r.type)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onPick(r.type)}
              className={cx("cursor-pointer border-t border-line hover:bg-surface-2", selected === r.type && "bg-accent/10")}
            >
              <td className="px-4 py-2">{r.situation}</td>
              <td className="px-4 py-2 font-medium">{CAMPAIGN_TYPE_COPY[r.type].name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TypeDescription({ type }: { type: TypeOrCustom }) {
  if (type === "custom")
    return (
      <aside data-testid="type-description" className="space-y-2 rounded-xl border border-line p-4 text-sm">
        <Badge>Custom</Badge>
        <p className="font-medium">{CUSTOM_COPY.tagline}</p>
        <p className="text-muted">Pick a type to apply a preset, or keep going with your own features.</p>
      </aside>
    );
  const k = CAMPAIGN_TYPE_COPY[type];
  const rows: [string, string | undefined][] = [
    ["You pay", k.youPay], ["Creator posts publicly", k.creatorPosts], ["You get", k.youGet],
    ["Risk", k.risk], ["Best for", k.bestFor], ["Needs", k.needs],
  ];
  return (
    <aside data-testid="type-description" className="space-y-3 rounded-xl border border-accent/40 bg-accent/10 p-4 text-sm">
      <div><Badge tone="info">{k.name}</Badge></div>
      <p className="text-base font-semibold">{k.tagline}</p>
      <p>{k.whatItIs}</p>
      <dl className="space-y-1">
        {rows.filter(([, v]) => v).map(([l, v]) => (
          <div key={l}><dt className="inline font-medium">{l}: </dt><dd className="inline">{v}</dd></div>
        ))}
      </dl>
      <div>
        <div className="mb-1 font-medium">Turns on</div>
        <ul className="flex flex-wrap gap-1.5">{k.turnsOn.map((t) => <li key={t}><Badge>{t}</Badge></li>)}</ul>
      </div>
    </aside>
  );
}

export function CompareDialog({ onClose }: { onClose: () => void }) {
  const rows: [string, (k: (typeof CAMPAIGN_TYPE_COPY)[CampaignType]) => string][] = [
    ["Tagline", (k) => k.tagline], ["What it is", (k) => k.whatItIs], ["You pay", (k) => k.youPay],
    ["Creator posts publicly", (k) => k.creatorPosts], ["You get", (k) => k.youGet], ["Risk", (k) => k.risk],
    ["Best for", (k) => k.bestFor], ["Needs", (k) => k.needs ?? "Nothing extra"], ["Turns on", (k) => k.turnsOn.join(", ")],
  ];
  return (
    <Dialog title="Compare types" onClose={onClose} wide>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-xs">
          <thead>
            <tr><th className="p-2" />{TYPE_ORDER.map((t) => <th key={t} className="p-2 text-sm">{CAMPAIGN_TYPE_COPY[t].name}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map(([label, f]) => (
              <tr key={label} className="border-t border-line align-top">
                <th className="w-28 p-2 font-medium">{label}</th>
                {TYPE_ORDER.map((t) => <td key={t} className="p-2">{f(CAMPAIGN_TYPE_COPY[t])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Dialog>
  );
}

const show = (v: unknown): string => {
  if (v === null || v === undefined || v === "") return "(empty)";
  if (typeof v === "boolean") return v ? "On" : "Off";
  if (Array.isArray(v)) return v.map((x) => (typeof x === "object" ? Object.values(x as object).filter((y) => y !== "").join(" · ") : String(x))).join("; ") || "(empty)";
  if (typeof v === "object") return Object.values(v as object).join(" ");
  return String(v);
};

/** Switching type never silently overwrites: show old and new side by side, plus the field diff. */
export function TypeSwitchDialog({ c, to, diff, onApply, onCancel }: { c: Campaign; to: CampaignType; diff: DiffEntry[]; onApply: (paths: string[]) => void; onCancel: () => void }) {
  const [selected, setSelected] = useState<string[]>(defaultSelection(diff));
  const toggle = (p: string) => setSelected((s) => (s.includes(p) ? s.filter((x) => x !== p) : [...s, p]));
  const col = (t: TypeOrCustom, heading: string) => {
    const k = t === "custom" ? null : CAMPAIGN_TYPE_COPY[t];
    return (
      <div className="rounded-lg border border-line p-3 text-sm">
        <div className="text-xs uppercase text-muted">{heading}</div>
        <div className="font-semibold">{k ? k.name : CUSTOM_COPY.name}</div>
        <div className="text-muted">{k ? k.tagline : CUSTOM_COPY.tagline}</div>
        <p className="mt-2 text-xs">{k ? k.whatItIs : CUSTOM_COPY.whatItIs}</p>
      </div>
    );
  };
  return (
    <Dialog title={`Switch to ${CAMPAIGN_TYPE_COPY[to].name}?`} onClose={onCancel} wide>
      <div className="grid gap-3 sm:grid-cols-2" data-testid="switch-descriptions">
        {col(c.type, "Current")}
        {col(to, "New")}
      </div>
      <h3 className="mb-1 mt-5 text-sm font-semibold">What would change ({diff.length})</h3>
      <p className="mb-2 text-xs text-muted">Fields you edited are kept by default. Tick a row to overwrite it with the preset value.</p>
      <div className="max-h-72 overflow-y-auto rounded-lg border border-line">
        <table className="w-full text-xs">
          <thead className="text-left text-muted"><tr><th className="p-2" /><th className="p-2">Field</th><th className="p-2">Now</th><th className="p-2">Preset</th></tr></thead>
          <tbody>
            {diff.map((d) => (
              <tr key={d.path} className="border-t border-line">
                <td className="p-2"><input type="checkbox" aria-label={`Apply ${d.label}`} checked={selected.includes(d.path)} onChange={() => toggle(d.path)} /></td>
                <td className="p-2">{d.label} {d.edited && <Badge tone="warn">You edited this</Badge>}</td>
                <td className="p-2 text-muted">{show(d.from)}</td>
                <td className="p-2">{show(d.to)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant="primary" onClick={() => onApply(selected)}>Apply {selected.length} change{selected.length === 1 ? "" : "s"}</Button>
      </div>
    </Dialog>
  );
}

/** Live preview of the steps the chosen type produces, so picking a type visibly changes the flow. */
export function FlowPreview({ steps, optional, type }: { steps: string[]; optional: string[]; type: TypeOrCustom }) {
  return (
    <div data-testid="flow-preview" className="rounded-xl border border-accent/40 bg-accent/10 p-4">
      <div className="mb-2 text-sm font-semibold">
        {type === "custom" ? "Your flow: choose a type above to get a guided flow" : `Your ${CAMPAIGN_TYPE_COPY[type].name} flow (${steps.length} steps)`}
      </div>
      <ol className="flex flex-wrap items-center gap-1.5 text-xs">
        {steps.map((s, i) => (
          <li key={s} className="flex items-center gap-1.5">
            <span className={cx("rounded-full border px-2 py-0.5", optional.includes(s) ? "border-dashed border-line-strong text-muted" : "border-accent/40 bg-surface")}>
              {STEP_TITLES[s as StepId]}{optional.includes(s) ? " (optional)" : ""}
            </span>
            {i < steps.length - 1 && <span className="text-muted">→</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}
