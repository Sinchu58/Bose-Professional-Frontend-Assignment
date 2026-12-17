import { useState } from "react";

export default function ExpandableList({
  items,
  initialLimit = 2,
  renderItem,
  emptyFallback = <span className="muted-text">—</span>,
}) {
  const [expanded, setExpanded] = useState(false);

  if (!items || items.length === 0) {
    return emptyFallback;
  }

  const hasMore = items.length > initialLimit;
  const visibleItems = expanded ? items : items.slice(0, initialLimit);

  return (
    <div
      className="expandable-list"
      onClick={(e) => e.stopPropagation()}
    >
      <div className={`expandable-items ${expanded && items.length > 4 ? "expandable-scroll" : ""}`}>
        {visibleItems.map((item, idx) => renderItem(item, idx))}
      </div>

      {hasMore && (
        <button
          type="button"
          className="view-more-btn"
          aria-expanded={expanded}
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((prev) => !prev);
          }}
        >
          {expanded ? "View Less" : `View More (+${items.length - initialLimit})`}
        </button>
      )}
    </div>
  );
}
