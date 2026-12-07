import { ReactNode, useMemo, useState } from "react";
import { cn } from "./cn";

export type SortDirection = "asc" | "desc";
export type DataTableSort = { key: string; direction: SortDirection };

export type DataTableColumn<Row> = {
  key: string;
  header: string;
  className?: string;
  render: (row: Row) => ReactNode;
  /** Opt-in: clic en el encabezado ordena por esta columna (sin esto no cambia nada). */
  sortable?: boolean;
  /** Valor crudo para comparar al ordenar. Solo se usa si `sortable` es true. */
  sortValue?: (row: Row) => string | number | null | undefined;
};

type DataTableProps<Row> = {
  columns: DataTableColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  emptyMessage: string;
  onRowClick?: (row: Row) => void;
  onRowDoubleClick?: (row: Row) => void;
  /** Tooltip de ayuda en filas con doble clic. Por defecto "Doble clic para ver detalle". */
  doubleClickHint?: string;
  /** Orden controlado. Si no se pasa, el orden es interno (no controlado). */
  sort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort | null) => void;
  dense?: boolean;
};

function compareSortValues(a: string | number | null | undefined, b: string | number | null | undefined): number {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true });
}

/** Ordena filas según la columna activa. Devuelve las mismas filas si no hay orden. */
export function sortTableRows<Row>(
  columns: DataTableColumn<Row>[],
  rows: Row[],
  sort: DataTableSort | null | undefined
): Row[] {
  if (!sort) return rows;
  const column = columns.find((item) => item.key === sort.key);
  if (!column || !column.sortValue) return rows;
  const getValue = column.sortValue;
  const direction = sort.direction === "desc" ? -1 : 1;
  return [...rows].sort((a, b) => compareSortValues(getValue(a), getValue(b)) * direction);
}

/** Siguiente estado del ciclo: sin orden → asc → desc → sin orden. */
export function nextTableSort(current: DataTableSort | null | undefined, key: string): DataTableSort | null {
  if (!current || current.key !== key) return { key, direction: "asc" };
  if (current.direction === "asc") return { key, direction: "desc" };
  return null;
}

export function DataTable<Row>({
  columns,
  rows,
  rowKey,
  emptyMessage,
  onRowClick,
  onRowDoubleClick,
  doubleClickHint = "Doble clic para ver detalle",
  sort: controlledSort,
  onSortChange: controlledOnSortChange,
  dense = false,
}: DataTableProps<Row>) {
  const [internalSort, setInternalSort] = useState<DataTableSort | null>(null);
  const sort = controlledSort !== undefined ? controlledSort : internalSort;
  const handleSortChange = controlledOnSortChange ?? setInternalSort;

  const visibleRows = useMemo(
    () =>
      controlledSort !== undefined
        ? rows
        : sortTableRows(columns, rows, sort),
    [columns, rows, sort, controlledSort]
  );

  const interactive = Boolean(onRowClick || onRowDoubleClick);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-y divide-border text-sm text-card-foreground">
          <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              {columns.map((column) => {
                const clickable = Boolean(column.sortable && column.sortValue);
                const active = sort?.key === column.key;
                return (
                  <th
                    key={column.key}
                    className={cn(
                      dense ? "px-3 py-1.5 font-semibold" : "px-4 py-3 font-semibold",
                      clickable && "cursor-pointer select-none hover:text-foreground",
                      column.className
                    )}
                    onClick={clickable ? () => handleSortChange(nextTableSort(sort, column.key)) : undefined}
                    title={clickable ? "Clic para ordenar" : undefined}
                    aria-sort={active ? (sort?.direction === "asc" ? "ascending" : "descending") : undefined}
                  >
                    {column.header}
                    {clickable && active ? (sort?.direction === "asc" ? " ▲" : " ▼") : null}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {visibleRows.length > 0 ? (
              visibleRows.map((row) => (
                <tr
                  key={rowKey(row)}
                  className={cn("align-top", interactive && "cursor-pointer hover:bg-accent/50")}
                  onClick={() => onRowClick?.(row)}
                  onDoubleClick={() => onRowDoubleClick?.(row)}
                  title={onRowDoubleClick ? doubleClickHint : undefined}
                >
                  {columns.map((column) => (
                    <td key={column.key} className={cn(dense ? "px-3 py-1.5" : "px-4 py-3", column.className)}>
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-muted-foreground">
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
