import { useEffect, useMemo, useState } from "react";

import { DataTable, sortTableRows, type DataTableColumn, type DataTableSort } from "./data-table";
import { Pagination } from "./pagination";

type PaginatedDataTableProps<Row> = {
  columns: DataTableColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  emptyMessage: string;
  pageSize?: number;
  dense?: boolean;
  onRowClick?: (row: Row) => void;
  onRowDoubleClick?: (row: Row) => void;
  doubleClickHint?: string;
  /** Orden controlado. Si no se pasa, el orden es interno (no controlado). */
  sort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort | null) => void;
  label?: string;
};

export function PaginatedDataTable<Row>({
  columns,
  rows,
  rowKey,
  emptyMessage,
  pageSize = 10,
  dense = false,
  onRowClick,
  onRowDoubleClick,
  doubleClickHint,
  sort: controlledSort,
  onSortChange: controlledOnSortChange,
  label = "registros",
}: PaginatedDataTableProps<Row>) {
  const [page, setPage] = useState(1);
  const [internalSort, setInternalSort] = useState<DataTableSort | null>(null);
  const sort = controlledSort !== undefined ? controlledSort : internalSort;
  const handleSortChange = controlledOnSortChange ?? setInternalSort;

  // El orden se aplica sobre todas las filas antes de paginar.
  const sortedRows = useMemo(() => sortTableRows(columns, rows, sort), [columns, rows, sort]);
  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  useEffect(() => {
    setPage(1);
  }, [sort?.key, sort?.direction]);

  const start = (page - 1) * pageSize;
  const pagedRows = sortedRows.slice(start, start + pageSize);

  return (
    <div className="space-y-3">
      <DataTable
        columns={columns}
        rows={pagedRows}
        rowKey={rowKey}
        emptyMessage={emptyMessage}
        dense={dense}
        onRowClick={onRowClick}
        onRowDoubleClick={onRowDoubleClick}
        doubleClickHint={doubleClickHint}
        sort={sort}
        onSortChange={handleSortChange}
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">{sortedRows.length} {label}</p>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>
    </div>
  );
}
