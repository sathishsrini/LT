'use client';

import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './table.jsx';
import { cn } from '@/lib/utils.js';

export function sortRows(rows, sort, columns) {
  if (!sort?.key) return rows;
  const col = columns.find((c) => c.key === sort.key);
  if (!col) return rows;
  const get = col.sortValue || ((r) => r[sort.key]);
  const dir = sort.dir === 'desc' ? -1 : 1;
  return [...rows].sort((a, b) => {
    const x = get(a);
    const y = get(b);
    if (x == null && y == null) return 0;
    if (x == null) return 1;
    if (y == null) return -1;
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * dir;
    return String(x).localeCompare(String(y), undefined, { numeric: true, sensitivity: 'base' }) * dir;
  });
}

export function DataTable({ columns, rows, rowKey, sort, onSort, empty, className }) {
  const toggle = (key) => {
    if (!onSort) return;
    if (sort?.key !== key) onSort({ key, dir: 'asc' });
    else onSort({ key, dir: sort.dir === 'asc' ? 'desc' : 'asc' });
  };

  return (
    <div className={cn('rounded-xl border border-border bg-card shadow-sm', className)}>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((col) => {
              const active = sort?.key === col.key;
              const isSortable = !!onSort && (col.sortable === true || (col.sortable !== false && !!col.sortValue));
              return (
                <TableHead
                  key={col.key}
                  aria-sort={isSortable ? (active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none') : undefined}
                  className={cn(col.headClassName, col.hideOnMobile && 'hidden md:table-cell')}
                >
                  {isSortable ? (
                    <button
                      type="button"
                      onClick={() => toggle(col.key)}
                      className="inline-flex items-center gap-1.5 rounded-sm font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
                    >
                      {col.label}
                      {active ? (sort.dir === 'asc' ? <ArrowUp className="h-3.5 w-3.5 text-primary" /> : <ArrowDown className="h-3.5 w-3.5 text-primary" />) : <ArrowUpDown className="h-3 w-3 opacity-50" />}
                    </button>
                  ) : col.label}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length ? rows.map((row, idx) => (
            <TableRow key={rowKey ? rowKey(row, idx) : idx}>
              {columns.map((col) => (
                <TableCell key={col.key} className={cn(col.className, col.hideOnMobile && 'hidden md:table-cell')}>
                  {col.render ? col.render(row, idx) : row[col.key]}
                </TableCell>
              ))}
            </TableRow>
          )) : (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columns.length} className="p-0">
                {empty}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
