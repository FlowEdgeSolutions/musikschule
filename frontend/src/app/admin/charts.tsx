"use client";

import { motion, useReducedMotion } from "motion/react";
import { cx } from "./ui";

/**
 * Schlanke Diagramme für die Admin-Übersicht — ohne Chart-Bibliothek.
 * Jedes Diagramm hat eine unsichtbare Tabelle für Screenreader; die Grafik selbst ist aria-hidden.
 */

const EASE = [0.22, 1, 0.36, 1] as const;

/** Runde Achsenschritte (1, 2, 5, 10 …), höchstens etwa vier Linien. */
const niceScale = (max: number) => {
  if (max <= 0) return { top: 1, ticks: [0, 1] };
  const rough = max / 4;
  const pow = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max(1, [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= rough) ?? pow * 10);
  const top = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let t = 0; t <= top; t += step) ticks.push(t);
  return { top, ticks };
};

export type ColumnDatum = {
  key: string;
  label: string;
  /** Zweite Zeile unter der Beschriftung, z. B. das Jahr. */
  sublabel?: string;
  value: number;
  /** Ausführlicher Text für Tooltip und Screenreader. */
  detail: string;
  highlight?: boolean;
};

export function ColumnChart({
  data,
  caption,
  labelHeader,
  valueHeader,
  empty,
}: {
  data: ColumnDatum[];
  caption: string;
  labelHeader: string;
  valueHeader: string;
  empty: string;
}) {
  const reduceMotion = useReducedMotion();
  const max = Math.max(0, ...data.map((d) => d.value));

  if (max === 0) return <p className="py-10 text-center text-base text-stone-600">{empty}</p>;

  const { top, ticks } = niceScale(max);
  const last = data.length - 1;

  return (
    <figure>
      <div className="relative h-52" aria-hidden>
        {ticks.map((t) => (
          <div key={t} className="absolute inset-x-0 flex translate-y-1/2 items-center gap-2" style={{ bottom: `${(t / top) * 100}%` }}>
            <span className="w-7 text-right text-xs tabular-nums text-stone-500">{t}</span>
            <span className={cx("h-px flex-1", t === 0 ? "bg-stone-300" : "bg-stone-100")} />
          </div>
        ))}

        <div className="absolute inset-y-0 left-9 right-0 flex items-end gap-1 sm:gap-2">
          {data.map((d, i) => {
            const pct = (d.value / top) * 100;
            return (
              <div key={d.key} className="group relative flex h-full flex-1 items-end justify-center">
                <motion.div
                  className={cx(
                    "w-full max-w-10 rounded-t-md transition-opacity group-hover:opacity-80",
                    d.highlight ? "bg-[#d00000]" : "bg-stone-800",
                  )}
                  style={{ height: `${pct}%`, originY: 1 }}
                  initial={reduceMotion ? false : { scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.6, delay: i * 0.03, ease: EASE }}
                />
                {d.value > 0 ? (
                  <span
                    className="absolute text-xs font-semibold tabular-nums text-stone-800"
                    style={{ bottom: `calc(${pct}% + 4px)` }}
                  >
                    {d.value}
                  </span>
                ) : null}
                <span
                  className={cx(
                    "pointer-events-none absolute bottom-full z-10 mb-2 hidden w-max max-w-56 rounded-lg bg-[#161616] px-3 py-2 text-sm text-white shadow-lg group-hover:block",
                    i < 2 ? "left-0" : i > last - 2 ? "right-0" : "left-1/2 -translate-x-1/2",
                  )}
                >
                  {d.detail}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="ml-9 mt-2 flex gap-1 sm:gap-2" aria-hidden>
        {data.map((d, i) => (
          <span
            key={d.key}
            className={cx(
              "min-w-0 flex-1 text-center text-xs leading-tight",
              d.highlight ? "font-semibold text-[#b00000]" : "text-stone-600",
              (last - i) % 2 === 1 && "max-sm:invisible",
            )}
          >
            {d.label}
            {d.sublabel ? <span className="block text-stone-400">{d.sublabel}</span> : null}
          </span>
        ))}
      </div>

      {/* sr-only am div: eine Tabelle hält sich nicht an width: 1px und macht die Seite auf dem Handy breiter. */}
      <div className="sr-only">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{labelHeader}</th>
            <th scope="col">{valueHeader}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.key}>
              <th scope="row">
                {d.label} {d.sublabel}
              </th>
              <td>{d.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </figure>
  );
}

export type StackSegment = { key: string; label: string; color: string };

export type StackRow = {
  key: string;
  label: string;
  sublabel?: string;
  values: Record<string, number>;
  onClick?: () => void;
};

/** Waagerechte Balken, je Zeile nach Segmenten (z. B. Status) aufgeteilt. */
export function StackedBars({
  segments,
  rows,
  unit,
  empty,
}: {
  segments: StackSegment[];
  rows: StackRow[];
  unit: [singular: string, plural: string];
  empty: string;
}) {
  const reduceMotion = useReducedMotion();

  if (rows.length === 0) return <p className="py-10 text-center text-base text-stone-600">{empty}</p>;

  const totalOf = (row: StackRow) => segments.reduce((sum, s) => sum + (row.values[s.key] ?? 0), 0);
  const max = Math.max(1, ...rows.map(totalOf));
  const withUnit = (n: number) => `${n} ${n === 1 ? unit[0] : unit[1]}`;

  return (
    <div>
      <ul className="mb-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-stone-700" aria-label="Legende">
        {segments.map((s) => (
          <li key={s.key} className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: s.color }} aria-hidden />
            {s.label}
          </li>
        ))}
      </ul>

      <ul className="space-y-5">
        {rows.map((row, i) => {
          const total = totalOf(row);
          const breakdown = segments
            .filter((s) => (row.values[s.key] ?? 0) > 0)
            .map((s) => `${row.values[s.key]} ${s.label.toLowerCase()}`)
            .join(" · ");
          return (
            <li key={row.key} className="grid gap-x-5 gap-y-2 sm:grid-cols-[minmax(0,15rem)_1fr]">
              <div className="min-w-0">
                {row.onClick ? (
                  <button
                    type="button"
                    onClick={row.onClick}
                    title={row.label}
                    className="block max-w-full truncate text-left font-medium text-stone-900 underline-offset-2 hover:text-[#b00000] hover:underline"
                  >
                    {row.label}
                  </button>
                ) : (
                  <span className="block truncate font-medium text-stone-900" title={row.label}>{row.label}</span>
                )}
                {row.sublabel ? <span className="block text-sm text-stone-500">{row.sublabel}</span> : null}
              </div>

              <div>
                <div className="flex items-center gap-3">
                  <div className="h-7 flex-1 rounded-md bg-stone-100" aria-hidden>
                    {total > 0 ? (
                      <motion.div
                        className="flex h-full overflow-hidden rounded-md"
                        style={{ width: `${(total / max) * 100}%`, originX: 0 }}
                        initial={reduceMotion ? false : { scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.7, delay: i * 0.05, ease: EASE }}
                      >
                        {segments.map((s) => {
                          const value = row.values[s.key] ?? 0;
                          return value > 0 ? (
                            <span key={s.key} className="h-full" style={{ width: `${(value / total) * 100}%`, backgroundColor: s.color }} />
                          ) : null;
                        })}
                      </motion.div>
                    ) : null}
                  </div>
                  <span className="w-24 shrink-0 text-right text-base font-semibold tabular-nums text-stone-900">{withUnit(total)}</span>
                </div>
                <span className="mt-1 block text-sm text-stone-600">{total > 0 ? breakdown : "Noch keine Anfragen"}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
