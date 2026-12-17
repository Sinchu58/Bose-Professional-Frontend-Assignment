import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
  currentPage,
  totalPages,
  pageSize,
  totalMatching,
  startItem,
  endItem,
  selectedCount,
  onPageChange,
  onPageSizeChange,
}) {
  return (
    <footer className="table-footer">
      <div className="footer-count tabular-nums">
        {totalMatching === 0 ? (
          <span>Showing 0 of 0 candidates</span>
        ) : (
          <span>
            Showing{" "}
            <strong>
              {startItem.toLocaleString("en-IN")}–{endItem.toLocaleString("en-IN")}
            </strong>{" "}
            of <strong>{totalMatching.toLocaleString("en-IN")}</strong> candidates
          </span>
        )}
        <span className="footer-selected-note">
          {" "}· {selectedCount.toLocaleString("en-IN")} selected
        </span>
      </div>

      <div className="pagination-controls">
        <label className="page-size-label">
          <span>Rows per page</span>
          <select
            className="control-input control-compact"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            aria-label="Rows per page"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </label>

        <div className="page-nav">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
          >
            <ChevronLeft size={14} />
            Previous
          </button>

          <span className="page-status tabular-nums">
            Page {currentPage.toLocaleString("en-IN")} of {totalPages.toLocaleString("en-IN")}
          </span>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1)}
          >
            Next
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
}
