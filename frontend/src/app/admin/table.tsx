"use client";

import { useState, type ReactNode } from "react";
import { cx } from "./ui";

/**
 * Tabelle für den Admin: Spalten per Klick sortieren, seitenweise blättern.
 * Bewusst groß und ruhig gehalten — die Pflege machen nicht nur Technik-Profis.
 */

export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Wert zum Sortieren; ohne ihn ist die Spalte nicht sortierbar. */
  sortValue?: (row: T) => string | number;
  className?: string;
  /** Leere Felder lässt die Handy-Ansicht weg. */
  isEmpty?: (row: T) => boolean;
};

export type SortState = { key: string; direction: "asc" | "desc" };

type Props<T> = {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  sort: SortState;
  onSortChange: (sort: SortState) => void;
  onRowClick?: (row: T) => void;
  pageSize?: number;
  /** Wechselt bei neuem Filter, damit die Tabelle wieder auf Seite 1 springt. */
  resetKey?: string;
};

export function DataTable<T>({ rows, columns, rowKey, sort, onSortChange, onRowClick, pageSize = 25, resetKey = "" }: Props<T>) {
  const [pageState, setPageState] = useState({ page: 0, resetKey });
  const page = pageState.resetKey === resetKey ? pageState.page : 0;
  const setPage = (next: number) => setPageState({ page: next, resetKey });

  const sortColumn = columns.find((c) => c.key === sort.key);
  const sorted = sortColumn?.sortValue
    ? [...rows].sort((a, b) => {
        const av = sortColumn.sortValue!(a);
        const bv = sortColumn.sortValue!(b);
        const result = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv), "de");
        return sort.direction === "asc" ? result : -result;
      })
    : rows;

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const current = Math.min(page, pageCount - 1);
  const visible = sorted.slice(current * pageSize, current * pageSize + pageSize);

  const toggleSort = (key: string) =>
    onSortChange(sort.key === key ? { key, direction: sort.direction === "asc" ? "desc" : "asc" } : { key, direction: "asc" });

  return (
    <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      {/* Handy: jede Zeile als Karte, denn eine breite Tabelle wäre rechts abgeschnitten. */}
      <ul className="divide-y divide-stone-200 md:hidden">
        {visible.map((row) => (
          <li
            key={rowKey(row)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={cx("space-y-3 px-4 py-4", onRowClick && "cursor-pointer active:bg-stone-50")}
          >
            {columns.filter((column) => !column.isEmpty?.(row)).map((column) => (
              <div key={column.key} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 text-base">
                <span className="pt-0.5 text-sm text-stone-500">{column.header}</span>
                <div className="min-w-0 [overflow-wrap:anywhere]">{column.cell(row)}</div>
              </div>
            ))}
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-base">
          <thead className="border-b border-stone-200 bg-stone-50">
            <tr>
              {columns.map((column) => {
                const active = sort.key === column.key;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : undefined}
                    className={cx("px-4 py-3.5 text-sm font-semibold text-stone-700 whitespace-nowrap", column.className)}
                  >
                    {column.sortValue ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(column.key)}
                        className={cx("inline-flex items-center gap-1.5 hover:text-stone-950", active && "text-stone-950")}
                      >
                        {column.header}
                        <span aria-hidden className={cx("text-xs", active ? "text-[#d00000]" : "text-stone-400")}>
                          {active ? (sort.direction === "asc" ? "▲" : "▼") : "↕"}
                        </span>
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {visible.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cx("align-top transition", onRowClick && "cursor-pointer hover:bg-stone-50")}
              >
                {columns.map((column) => (
                  <td key={column.key} className={cx("px-4 py-4", column.className)}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 bg-stone-50 px-4 py-3 text-base sm:px-5 text-stone-600">
        <span>
          {sorted.length === 0
            ? "Keine Einträge"
            : `${current * pageSize + 1}–${Math.min(sorted.length, (current + 1) * pageSize)} von ${sorted.length}`}
        </span>
        {pageCount > 1 ? (
          <div className="flex items-center gap-2">
            <PageButton disabled={current === 0} onClick={() => setPage(current - 1)}>
              ← Zurück
            </PageButton>
            <span className="px-2">
              Seite {current + 1} von {pageCount}
            </span>
            <PageButton disabled={current >= pageCount - 1} onClick={() => setPage(current + 1)}>
              Weiter →
            </PageButton>
          </div>
        ) : null}
      </div>
    </div>
  );
}

const PageButton = ({ disabled, onClick, children }: { disabled: boolean; onClick: () => void; children: ReactNode }) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-base text-stone-800 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
  >
    {children}
  </button>
);

/** Auswahlfeld für Filter über der Tabelle. */
export const FilterSelect = ({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) => (
  <label className="flex w-full flex-col gap-1 sm:w-auto">
    <span className="text-sm font-medium text-stone-700">{label}</span>
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={cx(
        "w-full min-w-44 rounded-lg border bg-white px-3 py-2.5 text-base text-stone-900 focus:border-[#d00000] focus:outline-none focus:ring-2 focus:ring-[#d00000]/15",
        value ? "border-[#d00000]/60" : "border-stone-400",
      )}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </label>
);

/** Lädt Zeilen als CSV herunter (Semikolon + BOM, damit Excel Umlaute und Spalten richtig liest). */
export const downloadCsv = (filename: string, header: string[], rows: (string | number)[][]) => {
  const escape = (value: string | number) => {
    // Eingaben von Besuchern dürfen in Excel nicht als Formel starten (=, +, -, @).
    const raw = String(value);
    const text = typeof value === "string" && /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    return /[";\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const csv = [header, ...rows].map((row) => row.map(escape).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
