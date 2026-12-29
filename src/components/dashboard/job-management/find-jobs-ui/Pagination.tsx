import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { btnSecondary } from "../../shared/styles";

/*
  Previous · 1 2 3 · Next
  Shows at most 3 page numbers around the current page.
*/
type PaginationProps = {
  currentPage: number;
  lastPage: number; // the last page we can open right now
  loading: boolean;
  onPageChange: (page: number) => void;
};

export default function Pagination({
  currentPage,
  lastPage,
  loading,
  onPageChange,
}: PaginationProps) {
  const firstVisiblePage = Math.max(1, Math.min(currentPage - 1, lastPage - 2));
  const pages = [
    firstVisiblePage,
    firstVisiblePage + 1,
    firstVisiblePage + 2,
  ].filter((page) => page <= lastPage);

  const disabledStyle = "disabled:pointer-events-none disabled:opacity-40";

  return (
    <nav
      aria-label="Job result pages"
      className="flex items-center justify-center gap-2 pt-2"
    >
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1 || loading}
        aria-label="Previous page"
        className={`${btnSecondary} h-10 ${disabledStyle}`}
      >
        <ChevronLeft size={16} />
        <span className="hidden sm:inline">Previous</span>
      </button>

      {pages.map((page) => (
        <button
          key={page}
          type="button"
          onClick={() => onPageChange(page)}
          disabled={loading}
          aria-current={currentPage === page ? "page" : undefined}
          className={`h-10 min-w-10 rounded-lg border px-3 text-sm font-semibold transition ${disabledStyle} ${
            currentPage === page
              ? "border-violet-600 bg-violet-600 text-always-white"
              : "border-white/10 text-slate-300 hover:border-violet-500 hover:text-white"
          }`}
        >
          {page}
        </button>
      ))}

      {lastPage > pages[pages.length - 1] && (
        <MoreHorizontal size={18} className="text-slate-500" />
      )}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= lastPage || loading}
        aria-label="Next page"
        className={`${btnSecondary} h-10 ${disabledStyle}`}
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRight size={16} />
      </button>
    </nav>
  );
}
