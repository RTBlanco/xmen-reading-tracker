import data from "./catalog.json";
export const eras = data.eras;
export const eraLabel = (id: string) =>
  id === "U" ? "Ultimate" : id.startsWith("I") ? "Interlude" : "Era " + id;

export type Marker = { id: string; title: string; occ: number };
export type Issue = ReturnType<typeof rows>[number];
export type EraStats = (typeof eras)[number] & { list: Issue[]; read: number };
export type Tracker = {
  books: Record<string, string[]>;
  checked: Record<string, boolean>;
  current: Marker;
  selected: string;
};
export const initial: Tracker = {
  books: data.seed,
  checked: {},
  current: { id: "13", title: "House of M #1", occ: 0 },
  selected: "13",
};
export const storageKey = "xmen-react-v1";
export const normalize = (s: string) =>
  s
    .replace(/[’‘]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
export const keyOf = (m: Marker) => [m.id, normalize(m.title), m.occ].join("|");
export function rows(id: string, books: Tracker["books"]) {
  const counts = new Map<string, number>();
  return (books[id] ?? []).map((title, index) => {
    const name = normalize(title),
      occ = counts.get(name) ?? 0;
    counts.set(name, occ + 1);
    const marker = { id, title, occ };
    return { marker, index, key: keyOf(marker) };
  });
}
export function restore(base: Tracker, input: unknown): Tracker {
  if (!input || typeof input !== "object") throw Error();
  const obj = input as Partial<Tracker>;
  const books = { ...base.books };
  let found = false;
  for (const e of eras) {
    const list = (obj.books ?? (input as Record<string, unknown>))[e.id];
    if (list === undefined) continue;
    if (
      !Array.isArray(list) ||
      !list.length ||
      !list.every((s) => typeof s === "string" && s.trim())
    )
      throw Error();
    books[e.id] = list;
    found = true;
  }
  if (!found) throw Error();
  const checked = { ...base.checked };
  for (const [key, value] of Object.entries(obj.checked ?? {}))
    if (value === true) checked[key] = true;
  let current = obj.current ?? base.current;
  if (
    !eras.some((e) => e.id === current.id) ||
    typeof current.title !== "string"
  )
    throw Error();
  if (!rows(current.id, books).some((r) => r.key === keyOf(current)))
    current = rows(current.id, books)[0]?.marker ?? base.current;
  return {
    books,
    checked,
    current,
    selected: eras.find((e) => e.id === obj.selected)?.id ?? base.selected,
  };
}
export function load() {
  try {
    const value =
      localStorage.getItem(storageKey) ??
      localStorage.getItem("xmen-reading-tracker-v1");
    if (value) return restore(initial, JSON.parse(value));
  } catch {}
  return initial;
}
export function backup(state: Tracker) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(state)], { type: "application/json" }),
  );
  a.download = "xmen-reading-backup.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
