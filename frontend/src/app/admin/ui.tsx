"use client";

import type { ButtonHTMLAttributes, PropsWithChildren, ReactNode } from "react";

/** Kleine, einheitliche Bausteine für den Admin-Bereich. */

export const cx = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(" ");

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
};

export const Button = ({ variant = "secondary", className, type = "button", ...rest }: ButtonProps) => (
  <button
    type={type}
    className={cx(
      "inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-base font-medium transition",
      "disabled:cursor-not-allowed disabled:opacity-50",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d00000]",
      variant === "primary" && "bg-[#d00000] text-white hover:bg-[#b00000]",
      variant === "secondary" && "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50",
      variant === "ghost" && "text-stone-600 hover:bg-stone-100 hover:text-stone-900",
      variant === "danger" && "border border-red-200 bg-white text-red-700 hover:bg-red-50",
      className,
    )}
    {...rest}
  />
);

export const PageHeader = ({
  title,
  description,
  actions,
  back,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  back?: { label: string; onClick: () => void };
}) => (
  <header className="mb-8">
    {back ? (
      <button
        type="button"
        onClick={back.onClick}
        className="mb-4 inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-base text-stone-700 hover:bg-stone-50"
      >
        <span aria-hidden>←</span> {back.label}
      </button>
    ) : null}
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-['Playfair_Display',Georgia,serif] text-[1.75rem] font-medium [overflow-wrap:anywhere] sm:text-[2rem] text-stone-900">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-base text-stone-600">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  </header>
);

export const Card = ({ title, description, children, className }: PropsWithChildren<{ title?: string; description?: string; className?: string }>) => (
  <section className={cx("rounded-xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6", className)}>
    {title ? (
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
        {description ? <p className="mt-1 text-base text-stone-600">{description}</p> : null}
      </div>
    ) : null}
    {children}
  </section>
);

const inputClass =
  "w-full rounded-lg border border-stone-400 bg-white px-4 py-3 text-[17px] text-stone-900 placeholder:text-stone-400 focus:border-[#d00000] focus:outline-none focus:ring-2 focus:ring-[#d00000]/15";

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  placeholder?: string;
  type?: "text" | "date" | "time" | "email" | "tel" | "number";
  rows?: number;
  list?: string;
};

export const Field = ({ label, value, onChange, hint, placeholder, type = "text", rows, list }: FieldProps) => (
  <label className="block">
    <span className="mb-2 block text-base font-medium text-stone-800">{label}</span>
    {rows ? (
      <textarea
        className={cx(inputClass, "resize-y leading-relaxed")}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    ) : (
      <input
        className={inputClass}
        type={type}
        value={value}
        list={list}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    )}
    {hint ? <span className="mt-1.5 block text-sm text-stone-600">{hint}</span> : null}
  </label>
);

export const Toggle = ({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) => (
  <label className="flex cursor-pointer items-start justify-between gap-4 py-2">
    <span>
      <span className="block text-base font-medium text-stone-800">{label}</span>
      {description ? <span className="mt-0.5 block text-sm text-stone-600">{description}</span> : null}
    </span>
    <span className="relative mt-0.5 inline-flex shrink-0">
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="h-8 w-14 rounded-full bg-stone-300 transition peer-checked:bg-[#d00000] peer-focus-visible:ring-2 peer-focus-visible:ring-[#d00000]/30" />
      <span className="absolute left-1 top-1 h-6 w-6 rounded-full bg-white shadow transition peer-checked:translate-x-6" />
    </span>
  </label>
);

export const Badge = ({ tone, children }: PropsWithChildren<{ tone: "green" | "gray" | "red" | "amber" | "blue" }>) => (
  <span
    className={cx(
      "inline-flex items-center rounded-full px-3 py-1 text-sm font-medium whitespace-nowrap",
      tone === "green" && "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15",
      tone === "gray" && "bg-stone-100 text-stone-600 ring-1 ring-stone-500/10",
      tone === "red" && "bg-red-50 text-red-700 ring-1 ring-red-600/15",
      tone === "amber" && "bg-amber-50 text-amber-800 ring-1 ring-amber-600/20",
      tone === "blue" && "bg-sky-50 text-sky-700 ring-1 ring-sky-600/15",
    )}
  >
    {children}
  </span>
);

export const Segmented = <T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
}) => (
  // Auf dem Handy seitlich wischbar, statt die Seite breiter zu machen.
  <div className="inline-flex max-w-full overflow-x-auto rounded-lg border border-stone-200 bg-stone-100 p-1">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        onClick={() => onChange(option.value)}
        className={cx(
          "shrink-0 whitespace-nowrap rounded-md px-4 py-2 text-base transition",
          value === option.value ? "bg-white font-medium text-stone-900 shadow-sm" : "text-stone-600 hover:text-stone-900",
        )}
      >
        {option.label}
        {option.count !== undefined ? <span className="ml-2 text-sm text-stone-500">({option.count})</span> : null}
      </button>
    ))}
  </div>
);

export const SearchInput = ({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) => (
  <input
    type="search"
    value={value}
    placeholder={placeholder}
    onChange={(event) => onChange(event.target.value)}
    className={cx(inputClass, "sm:max-w-xs")}
  />
);

export const EmptyState = ({ title, text, action }: { title: string; text?: string; action?: ReactNode }) => (
  <div className="rounded-xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
    <p className="text-lg font-medium text-stone-800">{title}</p>
    {text ? <p className="mx-auto mt-2 max-w-md text-base text-stone-600">{text}</p> : null}
    {action ? <div className="mt-5">{action}</div> : null}
  </div>
);
