import { ArrowUpRight, Bookmark } from "lucide-react";
import type { Issue } from "../model";

type IssueRowProps = {
  issue: Issue;
  years: string;
  read: boolean;
  isCurrent: boolean;
  onReadChange: (read: boolean) => void;
  onBookmark: () => void;
};

export function IssueRow({
  issue,
  years,
  read,
  isCurrent,
  onReadChange,
  onBookmark,
}: IssueRowProps) {
  const { index, marker } = issue;
  const query = `site:marvel.com/comics ${marker.title.split(" (")[0]} ${years}`;

  return (
    <article id={isCurrent ? "current" : undefined}>
      <span>{String(index + 1).padStart(3, "0")}</span>
      <label>
        <input
          type="checkbox"
          checked={read}
          onChange={(event) => onReadChange(event.target.checked)}
        />
        <b>{marker.title}</b>
      </label>
      <button
        aria-label={`Bookmark ${marker.title}`}
        title="Set current issue"
        aria-pressed={isCurrent}
        onClick={onBookmark}
      >
        <Bookmark fill={isCurrent ? "currentColor" : "none"} />
      </button>
      <a
        aria-label={`Find ${marker.title}`}
        target="_blank"
        rel="noreferrer"
        href={`https://www.google.com/search?q=${encodeURIComponent(query)}`}
      >
        <span>Find comic</span>
        <ArrowUpRight />
      </a>
    </article>
  );
}
