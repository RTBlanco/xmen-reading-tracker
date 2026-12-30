import { keyOf, normalize, rows, type Issue, type Tracker } from "./model";

const pageSize = 20;
export const filters = ["All", "Unread", "Read"] as const;

export type TableView = {
  query: string;
  filter: (typeof filters)[number];
  page: number;
};

export const defaultView: TableView = { query: "", filter: "All", page: 0 };

export function bookmarkView({ selected, current, books }: Tracker): TableView {
  if (selected !== current.id) return defaultView;
  const key = keyOf(current);
  const index = rows(selected, books).findIndex((issue) => issue.key === key);
  return { ...defaultView, page: Math.max(0, Math.floor(index / pageSize)) };
}

export function getIssuePage(
  issues: Issue[],
  checked: Tracker["checked"],
  view: TableView,
) {
  const query = normalize(view.query);
  const visible = issues.filter(
    ({ marker, key }) =>
      normalize(marker.title).includes(query) &&
      (view.filter === "All" || !!checked[key] === (view.filter === "Read")),
  );
  const lastPage = Math.max(0, Math.ceil(visible.length / pageSize) - 1);
  const page = Math.min(view.page, lastPage);
  const start = page * pageSize;
  return { issues: visible.slice(start, start + pageSize), page, lastPage };
}
