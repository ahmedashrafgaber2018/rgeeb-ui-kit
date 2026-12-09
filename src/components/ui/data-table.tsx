"use client";

import * as React from "react";
import { Search, FileX2, AlertCircle, RefreshCw, Download } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";
import { Input } from "./input";
import { Skeleton } from "./skeleton";
import { Button } from "./button";
import { Card, CardContent } from "./card";
import { cn } from "../../lib/cn";

export interface DataTableColumn<T> {
  key: string;
  header: React.ReactNode;
  render: (row: T) => React.ReactNode;
  headClassName?: string;
  cellClassName?: string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: (T & { id: string | number })[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  emptyMessage?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  searchValue?: string;
  onSearchChange?: (v: string) => void;
  searchPlaceholder?: string;
  title?: React.ReactNode;
  actions?: React.ReactNode;
  exportActions?: React.ReactNode;
  className?: string;
  tableClassName?: string;
  containerClassName?: string;
  skeletonRows?: number;
  onRefresh?: () => void;
  rowClassName?: (row: T & { id: string | number }) => string | undefined;
}

export function DataTable<T>({
  columns,
  data,
  isLoading = false,
  isError = false,
  errorMessage = "Failed to load data",
  emptyMessage = "No records found",
  emptyDescription,
  emptyAction,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search…",
  title,
  actions,
  exportActions,
  className,
  tableClassName,
  containerClassName,
  skeletonRows = 6,
  onRefresh,
  rowClassName,
}: DataTableProps<T>) {
  const colSpan = columns.length;

  return (
    <Card
      className={cn(
        "overflow-hidden border-border/60 shadow-sm print:break-inside-auto print:border-none print:shadow-none",
        className,
      )}
    >
      {(title || searchValue !== undefined || actions || exportActions) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/30 px-4 py-3 sm:px-5">
          {title && (
            <h2 className="text-sm sm:text-base font-bold leading-none tracking-tight text-foreground pdf-title">
              {title}
            </h2>
          )}
          <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
            {onSearchChange && (
              <div className="relative w-full sm:w-auto no-print pdf-hide">
                <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchValue ?? ""}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full ps-9 sm:w-56 lg:w-72"
                />
              </div>
            )}
            {actions && <div className="no-print pdf-hide">{actions}</div>}
            {exportActions && (
              <div className="flex items-center gap-1.5 no-print pdf-hide">{exportActions}</div>
            )}
          </div>
        </div>
      )}

      <CardContent className="p-0 print:break-inside-auto">
        <div
          className={cn(
            "overflow-x-auto table-responsive-wrapper print:overflow-visible print:break-inside-auto",
            containerClassName,
          )}
        >
          <Table className={cn("w-full print:break-inside-auto", tableClassName ?? "min-w-max")}>
            <TableHeader>
              <TableRow className="bg-muted/20 hover:bg-muted/20">
                {columns.map((col) => {
                  const isAction = col.key === "actions" || col.key === "action";
                  const headClassName =
                    isAction && col.headClassName?.includes("w-20")
                      ? col.headClassName.replace(/\bw-20\b/g, "w-24 min-w-[95px]")
                      : col.headClassName;
                  return (
                    <TableHead
                      key={col.key}
                      className={cn(
                        "h-10 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap",
                        isAction
                          ? "text-center no-print print:hidden px-3 whitespace-nowrap min-w-[95px]"
                          : "text-start whitespace-nowrap",
                        headClassName,
                      )}
                    >
                      <span className="whitespace-nowrap inline-block">{col.header}</span>
                    </TableHead>
                  );
                })}
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading &&
                Array.from({ length: skeletonRows }).map((_, i) => (
                  <TableRow key={`sk-${i}`}>
                    {columns.map((col) => (
                      <TableCell key={col.key} className="px-4 py-3">
                        <Skeleton className="h-4 w-full rounded" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}

              {!isLoading && isError && (
                <TableRow>
                  <TableCell colSpan={colSpan} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
                        <AlertCircle className="h-7 w-7 text-destructive" />
                      </div>
                      <p className="text-sm font-semibold text-destructive">{errorMessage}</p>
                      {onRefresh && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-2 mt-1"
                          onClick={onRefresh}
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Retry
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )}

              {!isLoading && !isError && data.length === 0 && (
                <TableRow data-empty="true">
                  <TableCell colSpan={colSpan} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-3 px-6">
                      <div className="relative flex h-20 w-20 items-center justify-center">
                        <div className="absolute inset-0 rounded-full border-2 border-dashed border-muted-foreground/20" />
                        <FileX2 className="h-8 w-8 text-muted-foreground/40" />
                      </div>
                      <div className="space-y-1 max-w-xs">
                        <p className="text-sm font-semibold text-foreground/80">{emptyMessage}</p>
                        {emptyDescription && (
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {emptyDescription}
                          </p>
                        )}
                      </div>
                      {emptyAction && <div className="mt-1">{emptyAction}</div>}
                    </div>
                  </TableCell>
                </TableRow>
              )}

              {!isLoading &&
                !isError &&
                data.length > 0 &&
                data.map((row, i) => (
                  <TableRow
                    key={String(row.id ?? `row-${i}`)}
                    data-row-id={row.id != null ? String(row.id) : undefined}
                    className={rowClassName?.(row)}
                  >
                    {columns.map((col) => {
                      const isAction = col.key === "actions" || col.key === "action";
                      return (
                        <TableCell
                          key={col.key}
                          className={cn(
                            "px-4 py-3 align-middle",
                            isAction
                              ? "text-center no-print print:hidden px-3 whitespace-nowrap min-w-[90px]"
                              : "text-start",
                            col.cellClassName,
                          )}
                          data-label={typeof col.header === "string" ? col.header : col.key}
                        >
                          {col.render(row)}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

export interface ExportBtnProps {
  onClick: () => void;
  label?: string;
  loading?: boolean;
}

export function ExportCSVButton({ onClick, label = "CSV", loading }: ExportBtnProps) {
  return (
    <Button
      variant="outline"
      size="sm"
      className="h-8 gap-1.5 px-3 text-xs font-medium"
      onClick={onClick}
      disabled={loading}
    >
      <Download className="h-3.5 w-3.5 text-emerald-600" />
      {label}
    </Button>
  );
}

export function ExportPDFButton({ onClick, label = "PDF", loading }: ExportBtnProps) {
  return (
    <Button
      variant="outline"
      size="sm"
      className="h-8 gap-1.5 px-3 text-xs font-medium"
      onClick={onClick}
      disabled={loading}
    >
      <Download className="h-3.5 w-3.5 text-rose-500" />
      {label}
    </Button>
  );
}

export function ExportExcelButton({ onClick, label = "Excel", loading }: ExportBtnProps) {
  return (
    <Button
      variant="outline"
      size="sm"
      className="h-8 gap-1.5 px-3 text-xs font-medium"
      onClick={onClick}
      disabled={loading}
    >
      <Download className="h-3.5 w-3.5 text-green-600" />
      {label}
    </Button>
  );
}
