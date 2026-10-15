"use client";
import type { ReactNode } from "react";
import { GLOSSARY, type GlossaryKey } from "@/lib/copy";

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");

const input =
  "w-full rounded-[10px] border border-line bg-surface-2 px-3 py-2 text-sm text-fg placeholder:text-muted focus:border-accent focus:outline-none disabled:opacity-60";

export type Need = boolean | "recommended";

/** Marks a field as Required (blocks), Recommended (warns only) or Optional (default). */
export function NeedTag({ need }: { need?: Need }) {
  if (need === true) return <span className="ml-0.5 text-neg" title="Required" aria-label="Required">*</span>;
  if (need === "recommended") return <span className="ml-1 text-[11px] font-normal normal-case text-warn">(recommended)</span>;
  return <span className="ml-1 text-[11px] font-normal normal-case text-muted">(optional)</span>;
}

export function Field({ label, hint, children, className, need, term }: { label: string; hint?: ReactNode; children: ReactNode; className?: string; need?: Need; term?: GlossaryKey }) {
  return (
    <label className={cx("block space-y-1", className)}>
      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">{label}<NeedTag need={need} />{term && <InfoPopover term={GLOSSARY[term].term}>{GLOSSARY[term].text}</InfoPopover>}</span>
      {children}
      {hint && <span className="block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function TextInput(p: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...p} className={cx(input, p.className)} />;
}

export function NumberInput({
  value, onChange, ...rest
}: { value: number | null; onChange: (v: number | null) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return (
    <input
      {...rest}
      type="number"
      className={cx(input, rest.className)}
      value={value === null || Number.isNaN(value) ? "" : value}
      onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
    />
  );
}

export function Select<T extends string>({
  value, onChange, options, ...rest
}: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] } & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "value" | "onChange">) {
  return (
    <select {...rest} className={cx(input, rest.className)} value={value} onChange={(e) => onChange(e.target.value as T)}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

export function TextArea(p: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...p} className={cx(input, "min-h-20", p.className)} />;
}

export function Check({ checked, onChange, label, hint, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; disabled?: boolean }) {
  return (
    <label className={cx("flex items-start gap-2 text-sm", disabled && "opacity-50")}>
      <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--accent)]" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span>
        {label}
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
    </label>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx("relative h-6 w-11 shrink-0 rounded-full transition", checked ? "bg-accent" : "bg-surface-3")}
    >
      <span className={cx("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", checked ? "left-[22px]" : "left-0.5")} />
    </button>
  );
}

type Tone = "neutral" | "good" | "warn" | "bad" | "info";
const tones: Record<Tone, string> = {
  neutral: "bg-surface-3 text-muted",
  good: "bg-pos/15 text-pos",
  warn: "bg-warn/15 text-warn",
  bad: "bg-neg/15 text-neg",
  info: "bg-accent/15 text-accent",
};
export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={cx("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", tones[tone])}>{children}</span>;
}

export function Button({
  variant = "secondary", className, ...p
}: { variant?: "primary" | "secondary" | "ghost" | "danger" } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const v = {
    primary: "bg-accent text-on-accent hover:brightness-110 disabled:bg-surface-3 disabled:text-muted",
    secondary: "border border-line-strong bg-transparent text-fg hover:bg-surface-2 disabled:opacity-50",
    ghost: "text-accent hover:bg-surface-2",
    danger: "bg-neg text-white hover:brightness-110",
  }[variant];
  return <button type="button" {...p} className={cx("rounded-[10px] px-3.5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed", v, className)} />;
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cx("rounded-[14px] border border-line bg-surface p-5", className)}>{children}</section>;
}

export function Notice({ tone, children }: { tone: "warn" | "bad" | "info" | "good"; children: ReactNode }) {
  const t = {
    warn: "border-warn/40 bg-warn/10 text-warn",
    bad: "border-neg/40 bg-neg/10 text-neg",
    info: "border-line-strong bg-surface-2 text-fg",
    good: "border-pos/40 bg-pos/10 text-pos",
  }[tone];
  return <div className={cx("rounded-[10px] border px-3 py-2 text-sm", t)}>{children}</div>;
}

export function Dialog({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className={cx("my-8 w-full rounded-[14px] border border-line bg-surface p-6 shadow-[var(--shadow)]", wide ? "max-w-5xl" : "max-w-xl")}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="serif text-xl">{title}</h2>
          <Button variant="ghost" onClick={onClose} aria-label="Close">Close</Button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Segmented progress bar: one segment per stage, filled up to and including `current`. */
export function Stepper({ labels, current, onPick }: { labels: string[]; current: number; onPick?: (i: number) => void }) {
  return (
    <ol className="flex gap-2" aria-label="Progress">
      {labels.map((l, i) => (
        <li key={l} className="min-w-0 flex-1">
          <button
            type="button"
            disabled={!onPick}
            onClick={() => onPick?.(i)}
            aria-current={i === current ? "step" : undefined}
            className="block w-full text-left"
          >
            <span className={cx("block h-1 rounded-full", i <= current ? "bg-accent" : "bg-surface-3")} />
            <span className={cx("mt-1.5 block truncate text-xs", i === current ? "font-semibold text-fg" : "text-muted")}>{i + 1}. {l}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

/** The dashboard's little "i" that explains a term in plain language. */
export function InfoPopover({ term, children }: { term: string; children: ReactNode }) {
  return (
    <details className="group relative ml-1 inline-block align-middle">
      <summary
        aria-label={`What is ${term}?`}
        className="inline-flex h-4 w-4 cursor-pointer list-none items-center justify-center rounded-full border border-line-strong text-[10px] font-semibold normal-case text-muted marker:hidden hover:text-fg [&::-webkit-details-marker]:hidden"
      >
        i
      </summary>
      <span className="absolute left-0 top-6 z-20 block w-64 rounded-[10px] border border-line-strong bg-surface p-3 text-xs font-normal normal-case leading-relaxed tracking-normal text-fg shadow-[var(--shadow)]">
        <strong className="mb-1 block">{term}</strong>
        {children}
      </span>
    </details>
  );
}

export function Toast({ tone = "good", children, onClose }: { tone?: "good" | "warn" | "bad"; children: ReactNode; onClose?: () => void }) {
  return (
    <div role="status" className="flex items-start justify-between gap-3">
      <Notice tone={tone}>{children}</Notice>
      {onClose && <Button variant="ghost" onClick={onClose} aria-label="Dismiss">Dismiss</Button>}
    </div>
  );
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-[14px] border border-dashed border-line-strong p-8 text-center">
      <div className="serif text-lg">{title}</div>
      {children && <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function KPI({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="rounded-[14px] border border-line bg-surface p-4">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</div>
      <div className="serif mt-1 text-2xl">{value}</div>
      {sub && <div className="mt-0.5 text-xs text-muted">{sub}</div>}
    </div>
  );
}
