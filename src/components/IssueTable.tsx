import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { filters, getIssuePage, type TableView } from "../issueTable";
import { keyOf, type EraStats, type Marker, type Tracker } from "../model";
import { IssueRow } from "./IssueRow";

export type IssueTableProps = {
  era: EraStats;
  current: Marker;
  checked: Tracker["checked"];
  view: TableView;
  onViewChange: (view: TableView) => void;
  onMark: (keys: string[], read: boolean) => void;
  onBookmark: (marker: Marker) => void;
};

export function IssueTable({
  era,
  current,
  checked,
  view,
  onViewChange,
  onMark,
  onBookmark,
}: IssueTableProps) {
  const currentKey = keyOf(current);
  const { issues, page, lastPage } = getIssuePage(era.list, checked, view);

  function markThrough(index: number) {
    const keys = era.list.slice(0, index + 1).map((issue) => issue.key);
    onMark(keys, true);
  }

  return (
    <>
      <div className="tools">
        <label>
          <Search />
          <input
            type="search"
            placeholder="Search this era"
            value={view.query}
            onChange={(event) =>
              onViewChange({ ...view, query: event.target.value, page: 0 })
            }
          />
        </label>
        <div>
          {filters.map((filter) => (
            <button
              key={filter}
              aria-pressed={view.filter === filter}
              onClick={() => onViewChange({ ...view, filter, page: 0 })}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>
      <div className="issues">
        {issues.map((issue) => (
          <IssueRow
            key={issue.key}
            issue={issue}
            years={era.years}
            read={!!checked[issue.key]}
            isCurrent={issue.key === currentKey}
            onReadChange={(read) => onMark([issue.key], read)}
            onMarkThrough={() => markThrough(issue.index)}
            onBookmark={() => onBookmark(issue.marker)}
          />
        ))}
        {!issues.length && (
          <p>
            {era.list.length
              ? "No issues match your filters."
              : "No published list in this snapshot. Use the era menu to paste issues."}
          </p>
        )}
      </div>
      <footer>
        <button
          disabled={page === 0}
          onClick={() => onViewChange({ ...view, page: page - 1 })}
        >
          <ChevronLeft /> Previous
        </button>
        Page {page + 1} of {lastPage + 1}
        <button
          disabled={page === lastPage}
          onClick={() => onViewChange({ ...view, page: page + 1 })}
        >
          Next <ChevronRight />
        </button>
      </footer>
    </>
  );
}
