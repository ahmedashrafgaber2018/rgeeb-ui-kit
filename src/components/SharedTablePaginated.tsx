"use client";

import * as React from "react";
import { DataTable, type DataTableProps } from "./ui/data-table";
import { Button } from "./ui/button";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "../lib/cn";

export interface SharedTablePaginatedProps<T> extends DataTableProps<T> {
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  totalItems?: number;
  pageSize?: number;
  paginationVariant?: "numbers" | "simple" | "loadMore";
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
}

export interface SharedPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange?: (page: number) => void;
  totalItems?: number;
  pageSize: number;
  paginationVariant?: "numbers" | "simple" | "loadMore";
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
}

export function SharedPagination({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  pageSize,
  paginationVariant = "numbers",
  isLoadingMore,
  onLoadMore,
}: SharedPaginationProps) {
  const { t } = useTranslation();

  if (totalPages <= 1 && paginationVariant !== "loadMore") return null;

  if (paginationVariant === "simple") {
    return (
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-3 bg-muted/20 border border-t-0 rounded-b-lg border-border/60 no-print pdf-hide">
        <div className="flex items-center gap-2.5 text-xs text-muted-foreground font-medium">
          {totalItems !== undefined && (
            <span>
              {t("common.showingOf", "Showing {{start}}–{{end}} of {{total}}", {
                start: (currentPage - 1) * pageSize + 1,
                end: Math.min(currentPage * pageSize, totalItems),
                total: totalItems.toLocaleString(),
              })}
            </span>
          )}
          <span className="hidden sm:inline text-muted-foreground/40">•</span>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-background border border-border/70 text-xs font-semibold text-foreground shadow-xs">
            <span className="text-muted-foreground font-normal">{t("common.page", "Page")}</span>
            <span className="text-primary font-bold">{currentPage}</span>
            <span className="text-muted-foreground font-normal">/</span>
            <span>{totalPages.toLocaleString()}</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {totalPages > 2 && (
            <Button
              variant="outline"
              size="icon"
              onClick={() => onPageChange?.(1)}
              disabled={currentPage <= 1}
              className="h-8 w-8 p-0 cursor-pointer transition-all hover:bg-muted"
              title={t("common.firstPage", "First Page")}
            >
              <ChevronsLeft className="h-4 w-4 rtl:rotate-180" />
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange?.(currentPage - 1)}
            disabled={currentPage <= 1}
            className="h-8 px-3 text-xs gap-1.5 cursor-pointer font-medium transition-all hover:bg-muted"
          >
            <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" />
            <span>{t("common.previous", "Previous")}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange?.(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="h-8 px-3 text-xs gap-1.5 cursor-pointer font-medium transition-all hover:bg-muted"
          >
            <span>{t("common.next", "Next")}</span>
            <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
          </Button>
          {totalPages > 2 && (
            <Button
              variant="outline"
              size="icon"
              onClick={() => onPageChange?.(totalPages)}
              disabled={currentPage >= totalPages}
              className="h-8 w-8 p-0 cursor-pointer transition-all hover:bg-muted"
              title={t("common.lastPage", "Last Page")}
            >
              <ChevronsRight className="h-4 w-4 rtl:rotate-180" />
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (paginationVariant === "loadMore") {
    return (
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-3 bg-muted/20 border border-t-0 rounded-b-lg border-border/60 no-print pdf-hide">
        <p className="text-xs text-muted-foreground font-medium">
          {totalItems !== undefined
            ? `${t("common.showing", "Showing")} ${Math.min(currentPage * pageSize, totalItems).toLocaleString()} ${t("common.of", "of")} ${totalItems.toLocaleString()}`
            : `${t("common.page", "Page")} ${currentPage} / ${totalPages}`}
        </p>
        <div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => (onLoadMore ? onLoadMore() : onPageChange?.(currentPage + 1))}
            disabled={currentPage >= totalPages || isLoadingMore}
            className="h-8 px-4 text-xs gap-2 cursor-pointer font-semibold"
          >
            {isLoadingMore && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
            <span>
              {currentPage >= totalPages
                ? t("common.noMoreData", "No more data")
                : t("common.loadMore", "Load more")}
            </span>
          </Button>
        </div>
      </div>
    );
  }

  const getPages = () => {
    const siblingCount = 1;
    if (totalPages <= 9) {
      const all: number[] = [];
      for (let i = 1; i <= totalPages; i++) all.push(i);
      return all;
    }

    const startPages = [1, 2, 3].filter((p) => p <= totalPages);
    const endPages = [totalPages - 2, totalPages - 1, totalPages].filter((p) => p >= 1);
    const middlePages = [
      currentPage - siblingCount,
      currentPage,
      currentPage + siblingCount,
    ].filter((p) => p >= 1 && p <= totalPages);

    const pageSet = new Set<number>([...startPages, ...middlePages, ...endPages]);
    const sorted = Array.from(pageSet).sort((a, b) => a - b);

    const result: (number | string)[] = [];
    for (let i = 0; i < sorted.length; i++) {
      const current = sorted[i]!;
      const prev = sorted[i - 1];
      if (prev !== undefined) {
        if (current - prev === 2) result.push(prev + 1);
        else if (current - prev > 2) result.push("...");
      }
      result.push(current);
    }
    return result;
  };

  const pages = getPages();

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-3 bg-muted/20 border border-t-0 rounded-b-lg border-border/60 no-print pdf-hide">
      <div className="flex items-center gap-2.5 text-xs text-muted-foreground font-medium">
        {totalItems !== undefined ? (
          <span>
            {t("common.showingOf", "Showing {{start}}–{{end}} of {{total}}", {
              start: (currentPage - 1) * pageSize + 1,
              end: Math.min(currentPage * pageSize, totalItems),
              total: totalItems.toLocaleString(),
            })}
          </span>
        ) : (
          <span>
            {t("common.page", "Page")} {currentPage} {t("common.of", "of")}{" "}
            {totalPages.toLocaleString()}
          </span>
        )}
        <span className="hidden sm:inline text-muted-foreground/40">•</span>
        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-background border border-border/70 text-[11px] font-semibold text-foreground shadow-xs">
          <span className="text-muted-foreground font-normal">{t("common.page", "Page")}</span>
          <span className="text-primary font-bold">{currentPage}</span>
          <span className="text-muted-foreground font-normal">/</span>
          <span>{totalPages.toLocaleString()}</span>
        </div>
      </div>
      <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange?.(currentPage - 1)}
          disabled={currentPage <= 1}
          className="h-8 w-8 p-0 rounded-lg cursor-pointer transition-all hover:bg-muted"
          title={t("common.previous", "Previous")}
        >
          <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
        </Button>

        {pages.map((p, idx) => {
          if (p === "...") {
            return (
              <span
                key={`dots-${idx}`}
                className="h-8 min-w-[20px] px-1 flex items-center justify-center text-xs text-muted-foreground font-medium select-none tracking-widest"
              >
                ...
              </span>
            );
          }

          const isCurrent = p === currentPage;
          return (
            <Button
              key={p}
              variant={isCurrent ? "default" : "outline"}
              size="sm"
              onClick={() => onPageChange?.(p as number)}
              className={cn(
                "h-8 min-w-[34px] w-auto px-2.5 rounded-lg text-xs tabular-nums tracking-tight transition-all cursor-pointer",
                isCurrent
                  ? "bg-primary text-primary-foreground pointer-events-none font-bold shadow-xs scale-102"
                  : "hover:bg-muted hover:border-primary/40 font-medium text-foreground/80",
              )}
            >
              {typeof p === "number" ? p.toLocaleString() : p}
            </Button>
          );
        })}

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange?.(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="h-8 w-8 p-0 rounded-lg cursor-pointer transition-all hover:bg-muted"
          title={t("common.next", "Next")}
        >
          <ChevronRight className="h-4 w-4 rtl:rotate-180" />
        </Button>
      </div>
    </div>
  );
}

export function SharedTablePaginated<T>({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  totalItems,
  pageSize = 10,
  paginationVariant = "numbers",
  isLoadingMore,
  onLoadMore,
  ...props
}: SharedTablePaginatedProps<T>) {
  return (
    <div className="flex flex-col w-full min-w-0">
      <DataTable {...props} />
      <SharedPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
        totalItems={totalItems}
        pageSize={pageSize}
        paginationVariant={paginationVariant}
        isLoadingMore={isLoadingMore}
        onLoadMore={onLoadMore}
      />
    </div>
  );
}

export default SharedTablePaginated;
