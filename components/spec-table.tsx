import type { SpecTable as SpecTableData } from "@/lib/products";

type Props = {
  table: SpecTableData;
  index?: number;
};

export function SpecTable({ table, index }: Props) {
  return (
    <figure className="on-paper relative">
      {table.title && (
        <figcaption className="mb-3 flex items-baseline justify-between gap-4">
          <span className="font-mono text-[10px] tracking-[0.18em] text-mute-paper uppercase">
            {index !== undefined ? `Table ${index} · ` : ""}
            {table.title}
          </span>
          <span className="font-mono text-[10px] tracking-[0.18em] text-mute-paper/70 uppercase">
            {table.rows.length} rows
          </span>
        </figcaption>
      )}
      <div className="spec-scroll border border-paper-line bg-[#f6f6ef]">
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
        <p className="mt-3 font-mono text-[10.5px] leading-relaxed tracking-[0.06em] text-mute-paper">
          {table.note}
        </p>
      )}
      {table.columns.length > 4 && (
        <p className="mt-2 font-mono text-[9px] tracking-[0.14em] text-mute-paper/70 uppercase md:hidden">
          Scroll sideways for all columns →
        </p>
      )}
    </figure>
  );
}
