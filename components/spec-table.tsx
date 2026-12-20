import type { SpecTableData } from "@/lib/api";

import { ArrowRight } from "./icons";

type Props = {
  table: SpecTableData;
  index?: number;
};

export function SpecTable({ table, index }: Props) {
  return (
    <figure className="relative">
      {table.title && (
        <figcaption className="mb-2.5 flex items-baseline justify-between gap-4">
          <span className="text-[13.5px] font-semibold text-ink">
            {index !== undefined ? `Table ${index} · ` : ""}
            {table.title}
          </span>
          <span className="label text-muted tabular">
            {table.rows.length} rows
          </span>
        </figcaption>
      )}
      <div className="spec-scroll rounded-chip border border-rule bg-surface">
        <table className="spec-table">
          <thead>
            <tr>
              {table.columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.note && (
        <p className="mt-2.5 max-w-2xl text-[12.5px] leading-relaxed text-muted">
          {table.note}
        </p>
      )}
      {table.columns.length > 4 && (
        <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.06em] text-muted uppercase md:hidden">
          Scroll sideways for all columns
          <ArrowRight className="h-3 w-3" />
        </p>
      )}
    </figure>
  );
}
