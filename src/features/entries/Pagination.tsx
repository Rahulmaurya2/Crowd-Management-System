import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaginationProps {
  pageNumber: number;
  totalPages: number;
  pageSize: number;
  totalRecords: number;
  isFetching?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

function buildPageItems(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }

  const items: Array<number | 'ellipsis'> = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);

  if (left > 2) {
    items.push('ellipsis');
  }
  for (let p = left; p <= right; p += 1) {
    items.push(p);
  }
  if (right < total - 1) {
    items.push('ellipsis');
  }
  items.push(total);
  return items;
}

export function Pagination({
  pageNumber,
  totalPages,
  pageSize,
  totalRecords,
  isFetching = false,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const items = buildPageItems(pageNumber, safeTotalPages);
  const startRecord = totalRecords === 0 ? 0 : (pageNumber - 1) * pageSize + 1;
  const endRecord = Math.min(pageNumber * pageSize, totalRecords);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 px-5 py-3.5">
      <div className="flex items-center gap-3 text-xs text-slate-500">
        <span>
          Showing <span className="font-medium text-slate-700">{startRecord}</span>–
          <span className="font-medium text-slate-700">{endRecord}</span> of{' '}
          <span className="font-medium text-slate-700">{totalRecords}</span> records
        </span>

        <label className="flex items-center gap-1.5">
          <span>Rows:</span>
          <select
            id="entries-page-size"
            name="pageSize"
            aria-label="Rows per page"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="h-7 cursor-pointer rounded border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none"
          >
            {[10, 25, 50].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>

      <nav aria-label="Entries pagination" className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(pageNumber - 1)}
          disabled={pageNumber <= 1 || isFetching}
          aria-label="Previous page"
          className="inline-flex h-8 w-8 items-center justify-center rounded text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        {items.map((item, idx) =>
          item === 'ellipsis' ? (
            <span
              key={`ellipsis-${idx}`}
              aria-hidden="true"
              className="inline-flex h-7 min-w-[28px] items-center justify-center rounded border border-slate-200 px-1.5 text-xs text-slate-500"
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              disabled={isFetching && item !== pageNumber}
              aria-label={`Page ${item}`}
              aria-current={item === pageNumber ? 'page' : undefined}
              className={cn(
                'relative inline-flex h-8 min-w-[30px] items-center justify-center px-2 text-xs font-medium transition-colors',
                item === pageNumber
                  ? 'font-semibold text-brand-600'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
              )}
            >
              {item}
              {item === pageNumber && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0.5 left-1.5 right-1.5 h-0.5 rounded-full bg-brand-500"
                />
              )}
            </button>
          ),
        )}

        <button
          type="button"
          onClick={() => onPageChange(pageNumber + 1)}
          disabled={pageNumber >= safeTotalPages || isFetching}
          aria-label="Next page"
          className="inline-flex h-8 w-8 items-center justify-center rounded text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
