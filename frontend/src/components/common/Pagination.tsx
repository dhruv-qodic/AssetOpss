import React, { useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PAGINATION_CONSTANTS } from '@/components/common/constants/Pagination.constants';

export interface PaginationProps {
  totalFiltered: number;
  startIndex: number;
  endIndex: number;
  totalPages: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  entityLabel?: string;
  className?: string;
  isPending?: boolean;
}

/**
 * @description: Reusable table and list pagination component providing page buttons, ellipsis intervals, and range indicator
 * @param {PaginationProps} props - PaginationProps containing record counts, current page, and change handlers
 * @returns {React.ReactElement | null} React pagination bar element or null if totalFiltered is 0
 */
export const Pagination: React.FC<PaginationProps> = ({
  totalFiltered,
  startIndex,
  endIndex,
  totalPages,
  currentPage,
  onPageChange,
  entityLabel = PAGINATION_CONSTANTS.DEFAULT_ENTITY_LABEL,
  className,
  isPending = false,
}) => {
  const { t: translatePagination } = useTranslation(
    PAGINATION_CONSTANTS.TRANSLATION_KEYS.NAMESPACE,
  );
  const [isPagePending, startTransition] = useTransition();

  /**
   * @description: Validates and triggers a page change when a valid different page is requested
   * @param {number} newPage - Target page number to navigate to
   * @returns {void}
   */
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages && newPage !== currentPage) {
      startTransition(() => {
        onPageChange(newPage);
      });
    }
  };

  /**
   * @description: Calculates an array of visible page numbers and ellipsis tokens based on the current page and total count
   * @returns {Array<number | string>} Array of page numbers and ellipsis markers ('..')
   */
  const generatePageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = PAGINATION_CONSTANTS.MAX_VISIBLE_PAGES;

    if (totalPages <= maxVisible + 2) {
      for (let pageNumber = 1; pageNumber <= totalPages; pageNumber++) {
        pages.push(pageNumber);
      }
    } else {
      pages.push(1);

      if (currentPage > 3) {
        pages.push(PAGINATION_CONSTANTS.ELLIPSIS_TOKEN);
      }

      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let pageNumber = start; pageNumber <= end; pageNumber++) {
        if (!pages.includes(pageNumber)) {
          pages.push(pageNumber);
        }
      }

      if (currentPage < totalPages - 2) {
        pages.push(PAGINATION_CONSTANTS.ELLIPSIS_TOKEN);
      }

      if (!pages.includes(totalPages)) {
        pages.push(totalPages);
      }
    }

    return pages;
  };

  if (totalFiltered === 0) return null;

  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-3.5 border-t border-slate-200/80 dark:border-slate-800 text-xs sm:text-sm select-none',
        className,
      )}
    >
      {/* Showing X to Y of Z {entityLabel} */}
      <div className="text-slate-500 dark:text-slate-400 font-medium">
        {translatePagination(PAGINATION_CONSTANTS.TRANSLATION_KEYS.SHOWING)}{' '}
        <span className="font-semibold text-slate-700 dark:text-slate-200">{startIndex}</span>{' '}
        {translatePagination(PAGINATION_CONSTANTS.TRANSLATION_KEYS.TO)}{' '}
        <span className="font-semibold text-slate-700 dark:text-slate-200">{endIndex}</span>{' '}
        {translatePagination(PAGINATION_CONSTANTS.TRANSLATION_KEYS.OF)}{' '}
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          {totalFiltered.toLocaleString()}
        </span>{' '}
        {entityLabel}
      </div>

      {/* Pagination Controls */}
      <div
        className={cn(
          'flex items-center gap-1.5 transition-opacity duration-150',
          (isPending || isPagePending) && 'opacity-60',
        )}
      >
        {/* Previous Button */}
        <button
          type="button"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="flex size-7.5 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label={translatePagination(PAGINATION_CONSTANTS.TRANSLATION_KEYS.PREVIOUS)}
        >
          <ChevronLeft className="size-4" />
        </button>

        {/* Page Numbers */}
        {generatePageNumbers().map((pageItem, index) => {
          if (pageItem === PAGINATION_CONSTANTS.ELLIPSIS_TOKEN) {
            return (
              <span
                key={`ellipsis-${index}`}
                className="flex size-7.5 items-center justify-center text-slate-400 font-medium text-xs"
              >
                {PAGINATION_CONSTANTS.ELLIPSIS_TOKEN}
              </span>
            );
          }

          const pageNumber = pageItem as number;
          const isActive = pageNumber === currentPage;

          return (
            <button
              key={`page-${pageNumber}`}
              type="button"
              onClick={() => handlePageChange(pageNumber)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex size-7.5 items-center justify-center rounded-full font-medium text-xs sm:text-sm transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
                isActive
                  ? 'border border-primary text-primary bg-primary/10 font-semibold shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800',
              )}
            >
              {pageNumber}
            </button>
          );
        })}

        {/* Next Button */}
        <button
          type="button"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="flex size-7.5 items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label={translatePagination('common.next')}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
