import * as React from "react";

import { cn } from "../lib/cn";
import { useControllableState } from "../lib/a11y";
import { focusRing } from "../lib/focus-ring";

import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  type TableDensity,
} from "./table";
import { Pagination } from "./pagination";
import { Checkbox } from "./checkbox";
import { Input } from "./input";

/**
 * DataTable — configuration-driven table with the heavy lifting built in:
 * client-side search, single-column sorting, row selection and pagination.
 *
 * Define `columns` and pass `data`; everything else is optional:
 *
 * ```tsx
 * <DataTable
 *   columns={[{ id: "name", header: "Name", sortValue: r => r.name }]}
 *   data={rows}
 *   searchable
 *   sortable
 *   selectable
 *   pageable
 * />
 * ```
 *
 * Every piece of state is controllable (`query`, `sort`, `selected`, `page`
 * each pair with their matching change callback), and the table is fully
 * keyboard accessible.
 */

export interface DataTableColumn<T> {
  id: string;
  header: React.ReactNode;
  /** Render the cell contents for a row. */
  cell?: (row: T) => React.ReactNode;
  /** Value used for sorting when `sortable` is true. */
  sortValue?: (row: T) => string | number;
  sortable?: boolean;
  /** Horizontal alignment. */
  align?: "left" | "center" | "right";
  /** Width utility applied to the header cell. */
  width?: string;
  headerClassName?: string;
  cellClassName?: string;
}

export interface DataTableSort {
  key: string;
  desc: boolean;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  /** Stable row id; defaults to `row.id ?? String(index)`. */
  getRowId?: (row: T, index: number) => string;

  /* --- Search --- */
  searchable?: boolean;
  query?: string;
  onQueryChange?: (query: string) => void;

  /* --- Sorting --- */
  sortable?: boolean;
  sort?: DataTableSort;
  onSortChange?: (sort: DataTableSort | undefined) => void;

  /* --- Selection --- */
  selectable?: boolean;
  selected?: string[];
  defaultSelected?: string[];
  onSelectionChange?: (ids: string[]) => void;

  /* --- Pagination --- */
  pageable?: boolean;
  pageSize?: number;
  page?: number;
  onPageChange?: (page: number) => void;

  density?: TableDensity;
  /** Extra controls rendered above the table (e.g. an "Export" button). */
  toolbar?: React.ReactNode;
  loading?: boolean;
  emptyState?: React.ReactNode;
  className?: string;
}

function defaultRowId<T>(row: T, index: number): string {
  const candidate = (row as Record<string, unknown>)?.id;
  return candidate != null ? String(candidate) : String(index);
}

export function DataTable<T>({
  columns,
  data,
  getRowId = defaultRowId,
  searchable = false,
  query: queryProp,
  onQueryChange,
  sortable = false,
  sort: sortProp,
  onSortChange,
  selectable = false,
  selected: selectedProp,
  defaultSelected = [],
  onSelectionChange,
  pageable = false,
  pageSize = 10,
  page: pageProp,
  onPageChange,
  density = "comfortable",
  toolbar,
  loading = false,
  emptyState = "No results found.",
  className,
}: DataTableProps<T>) {
  const [query, setQuery] = useControllableState<string>({
    value: queryProp,
    defaultValue: "",
    onChange: onQueryChange,
    name: "DataTable",
  });

  const [sort, setSort] = useControllableState<DataTableSort | undefined>({
    value: sortProp,
    defaultValue: undefined,
    onChange: onSortChange,
    name: "DataTable",
  });

  const [selected, setSelected] = useControllableState<string[]>({
    value: selectedProp,
    defaultValue: defaultSelected,
    onChange: onSelectionChange,
    name: "DataTable",
  });

  const [page, setPage] = useControllableState<number>({
    value: pageProp,
    defaultValue: 1,
    onChange: onPageChange,
    name: "DataTable",
  });

  const filtered = React.useMemo(() => {
    if (!searchable || !query.trim()) return data;
    const needle = query.trim().toLowerCase();
    return data.filter((row) =>
      columns.some((column) => {
        const value = column.sortValue?.(row) ?? column.cell?.(row);
        if (value == null) return false;
        return String(value).toLowerCase().includes(needle);
      })
    );
  }, [data, query, searchable, columns]);

  const sorted = React.useMemo(() => {
    if (!sortable || !sort) return filtered;
    const column = columns.find((c) => c.id === sort.key);
    if (!column || !column.sortValue) return filtered;
    const factor = sort.desc ? -1 : 1;
    return [...filtered].sort((left, right) => {
      const a = column.sortValue!(left);
      const b = column.sortValue!(right);
      if (typeof a === "number" && typeof b === "number") {
        return (a - b) * factor;
      }
      return (
        String(a).localeCompare(String(b), undefined, { numeric: true }) * factor
      );
    });
  }, [filtered, sortable, sort, columns]);

  const pageCount = pageable
    ? Math.max(1, Math.ceil(sorted.length / pageSize))
    : 1;

  const clampedPage = React.useMemo(() => Math.min(Math.max(1, page), pageCount), [page, pageCount]);
  const pageStart = (clampedPage - 1) * pageSize;
  const pageRows = pageable ? sorted.slice(pageStart, pageStart + pageSize) : sorted;

  const toggleSort = (column: DataTableColumn<T>) => {
    if (!sortable || !column.sortable) return;
    setSort((current) =>
      current?.key === column.id
        ? current.desc
          ? undefined
          : { key: column.id, desc: true }
        : { key: column.id, desc: false }
    );
  };

  const rowIds = React.useMemo(
    () => pageRows.map((row, index) => getRowId(row, pageStart + index)),
    [pageRows, pageStart, getRowId]
  );

  const allSelected =
    rowIds.length > 0 && rowIds.every((id) => selected.includes(id));
  const someSelected = !allSelected && rowIds.some((id) => selected.includes(id));

  const toggleAll = () => {
    if (allSelected) {
      setSelected(selected.filter((id) => !rowIds.includes(id)));
    } else {
      setSelected(Array.from(new Set([...selected, ...rowIds])));
    }
  };

  const toggleRow = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
    );
  };

  const selectionColumn = selectable;

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {searchable || toolbar ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {toolbar}
          {searchable ? (
            <div className="w-full max-w-xs">
              <Input
                type="search"
                aria-label="Search"
                placeholder="Search…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                leadingIcon={
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="size-4"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" strokeLinecap="round" />
                  </svg>
                }
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {selectable ? (
        <div className="text-xs font-medium text-muted" aria-live="polite">
          {selected.length > 0
            ? `${selected.length} selected`
            : `${data.length} rows`}
        </div>
      ) : null}

      <Table density={density}>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {selectable ? (
              <TableHead className="w-12">
                <Checkbox
                  aria-label="Select all visible rows"
                  checked={allSelected}
                  indeterminate={someSelected}
                  onChange={toggleAll}
                  size="sm"
                />
              </TableHead>
            ) : null}
            {columns.map((column) => (
              <TableHead
                key={column.id}
                aria-sort={
                  sort?.key === column.id
                    ? sort.desc
                      ? "descending"
                      : "ascending"
                    : undefined
                }
                className={cn(
                  column.align === "center" && "text-center",
                  column.align === "right" && "text-right",
                  column.width,
                  column.headerClassName
                )}
              >
                {sortable && column.sortable ? (
                  <button
                    type="button"
                    onClick={() => toggleSort(column)}
                    className={cn(
                      "inline-flex select-none items-center gap-1.5",
                      focusRing,
                      sort?.key === column.id && "text-foreground"
                    )}
                  >
                    {column.header}
                    <SortIcon
                      active={sort?.key === column.id}
                      desc={sort?.desc}
                    />
                  </button>
                ) : (
                  column.header
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          {loading ? (
            <TableRow className="hover:bg-transparent">
              <TableCell
                colSpan={columns.length + (selectionColumn ? 1 : 0)}
                className="py-10 text-center"
              >
                <span className="inline-block size-5 animate-spin rounded-full border-2 border-line border-t-foreground" />
              </TableCell>
            </TableRow>
          ) : pageRows.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell
                colSpan={columns.length + (selectionColumn ? 1 : 0)}
                className="py-10 text-center"
              >
                {typeof emptyState === "string" ? (
                  <span className="text-sm text-faint">{emptyState}</span>
                ) : (
                  emptyState
                )}
              </TableCell>
            </TableRow>
          ) : (
            pageRows.map((row, index) => {
              const id = rowIds[index];
              const checked = selected.includes(id);
              return (
                <TableRow
                  key={id}
                  data-state={checked ? "selected" : undefined}
                  className={checked ? "bg-accent/10 hover:bg-accent/10" : undefined}
                >
                  {selectable ? (
                    <TableCell className="w-12" aria-hidden="true">
                      <Checkbox
                        aria-label={`Select row ${pageStart + index + 1}`}
                        checked={checked}
                        onChange={() => toggleRow(id)}
                        size="sm"
                      />
                    </TableCell>
                  ) : null}
                  {columns.map((column) => (
                    <TableCell
                      key={column.id}
                      className={cn(
                        column.align === "center" && "text-center",
                        column.align === "right" && "text-right",
                        column.cellClassName
                      )}
                    >
                      {column.cell
                        ? column.cell(row)
                        : String((row as Record<string, unknown>)[column.id] ?? "")}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      {pageable && pageCount > 1 ? (
        <Pagination
          page={clampedPage}
          pageCount={pageCount}
          onPageChange={setPage}
        />
      ) : null}
    </div>
  );
}

function SortIcon({
  active,
  desc,
}: {
  active: boolean;
  desc: boolean | undefined;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={cn(
        "size-3.5 text-faint",
        active && "text-foreground",
        active && desc && "rotate-180"
      )}
    >
      <path
        d="m8 9 4-4 4 4m-8 6 4 4 4-4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}