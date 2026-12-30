import { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Bookmark,
  Search,
  ArrowUpRight,
  ArrowRight,
  Download,
  Upload,
  ChevronLeft,
  ChevronRight,
  Check,
  MoreHorizontal,
  BookOpen,
} from "lucide-react";
import {
  backup,
  eras,
  keyOf,
  load,
  normalize,
  restore,
  rows,
  storageKey,
  type Tracker,
} from "./model";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "./style.css";
const size = 20;
const start = (s: Tracker) =>
  s.selected === s.current.id
    ? Math.max(
        0,
        Math.floor(
          rows(s.selected, s.books).findIndex(
            (r) => r.key === keyOf(s.current),
          ) / size,
        ),
      )
    : 0;
const label = (id: string) =>
  id === "U" ? "Ultimate" : id.startsWith("I") ? "Interlude" : "Era " + id;
function App() {
  const [state, set] = useState(load);
  const { books, checked, current, selected } = state;
  const [query, search] = useState(""),
    [filter, change] = useState("All"),
    [page, turn] = useState(() => start(state)),
    [error, warn] = useState("");
  const input = useRef<HTMLInputElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    area = useRef<HTMLTextAreaElement>(null);
  const sections = useMemo(
    () => eras.map((e) => ({ ...e, list: rows(e.id, books) })),
    [books],
  );
  const stats = useMemo(
    () =>
      sections.map((e) => ({
        ...e,
        read: e.list.filter((r) => checked[r.key]).length,
      })),
    [sections, checked],
  );
  const era = stats.find((e) => e.id === selected)!;
  const total = stats.reduce((n, e) => n + e.list.length, 0),
    done = stats.reduce((n, e) => n + e.read, 0);
  const visible = era.list.filter(
    ({ marker, key }) =>
      normalize(marker.title).includes(normalize(query)) &&
      (filter === "All" || !!checked[key] === (filter === "Read")),
  );
  const last = Math.max(0, Math.ceil(visible.length / size) - 1),
    p = Math.min(page, last);
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      warn("Storage unavailable. Export a backup before closing.");
    }
  }, [state]);
  useEffect(() => {
    const nav = document.querySelector("nav")!,
      active = nav.querySelector<HTMLElement>("[aria-current]")!;
    nav.scrollTop = active.offsetTop - nav.clientHeight / 2;
  }, [selected]);
  function show(next: Tracker, jump = false) {
    set(next);
    search("");
    change("All");
    turn(jump ? start(next) : 0);
    if (jump)
      requestAnimationFrame(() =>
        document.getElementById("current")?.scrollIntoView({ block: "center" }),
      );
  }
  function mark(keys: string[], value: boolean) {
    const next = { ...checked };
    for (const k of keys)
      if (value) next[k] = true;
      else delete next[k];
    set({ ...state, checked: next });
  }
  function bulk(value: boolean) {
    if (
      confirm(
        (value ? "Mark all entries read in " : "Clear all checks in ") +
          era.title +
          "?",
      )
    )
      mark(
        era.list.map((r) => r.key),
        value,
      );
    dialog.current?.close();
  }
  async function importFile(file: File) {
    try {
      const next = restore(state, JSON.parse(await file.text()));
      if (confirm("Replace matching issue lists and merge saved checkmarks?")) {
        show(next, true);
        warn("");
      }
    } catch {
      warn("Could not import this file. Choose an X-Men tracker JSON backup.");
    }
  }
  return (
    <>
      <header>
        <span className="logo">X</span>
        <strong>X-MEN</strong>
        <span className="brand">Reading tracker</span>
        <div className="space" />
        <input
          hidden
          ref={input}
          type="file"
          accept=".json"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void importFile(f);
            e.target.value = "";
          }}
        />
        <button onClick={() => input.current?.click()}>
          <Upload />
          Import
        </button>
        <button onClick={() => backup(state)}>
          <Download />
          Export
        </button>
      </header>
      {error && <div role="alert">{error}</div>}
      <div className="layout">
        <aside>
          <div className="summary">
            <small>Entire collection</small>
            <b>
              {done.toLocaleString()} / {total.toLocaleString()} read
            </b>
            <progress value={done} max={total} />
          </div>
          <nav aria-label="Reading eras">
            {stats.map((e) => (
              <button
                key={e.id}
                aria-current={e.id === selected ? "page" : undefined}
                onClick={() => show({ ...state, selected: e.id })}
              >
                <em>{e.id.padStart(2, "0")}</em>
                <span>
                  {e.title}
                  <sub>
                    {e.years} ·{" "}
                    {e.list.length ? e.read + " / " + e.list.length : "Pending"}
                  </sub>
                </span>
                {e.read > 0 && e.read === e.list.length && <Check />}
              </button>
            ))}
          </nav>
          <select
            aria-label="Choose era"
            value={selected}
            onChange={(e) => show({ ...state, selected: e.target.value })}
          >
            {stats.map((e) => (
              <option key={e.id} value={e.id}>
                {label(e.id)} · {e.title}
              </option>
            ))}
          </select>
        </aside>
        <main>
          <section>
            <div className="art" aria-hidden="true">
              X
            </div>
            <small>
              <Bookmark fill="currentColor" /> Currently reading ·{" "}
              {label(current.id)}
            </small>
            <h1>{current.title}</h1>
            <button
              onClick={() => show({ ...state, selected: current.id }, true)}
            >
              Jump to issue <ArrowRight />
            </button>
          </section>
          <div className="heading">
            <div>
              <small>
                {label(selected)} &nbsp; / &nbsp; {era.years}
              </small>
              <h2>{era.title}</h2>
            </div>
            <div className="space" />
            <a href={era.url} target="_blank" rel="noreferrer">
              <BookOpen />
              Reading order <ArrowUpRight />
            </a>
            <button
              aria-label="Manage era"
              onClick={() => dialog.current?.showModal()}
            >
              <MoreHorizontal />
            </button>
          </div>
          <div className="meter">
            <progress max={era.list.length || 1} value={era.read} />
            {era.read} of {era.list.length} read
          </div>
          <div className="tools">
            <label>
              <Search />
              <input
                type="search"
                placeholder="Search this era"
                value={query}
                onChange={(e) => {
                  search(e.target.value);
                  turn(0);
                }}
              />
            </label>
            <div>
              {["All", "Unread", "Read"].map((f) => (
                <button
                  key={f}
                  aria-pressed={filter === f}
                  onClick={() => {
                    change(f);
                    turn(0);
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="issues">
            {visible
              .slice(p * size, p * size + size)
              .map(({ marker, key, index }) => {
                const here = key === keyOf(current);
                return (
                  <article key={key} id={here ? "current" : undefined}>
                    <span>{String(index + 1).padStart(3, "0")}</span>
                    <label>
                      <input
                        type="checkbox"
                        checked={!!checked[key]}
                        onChange={(e) => mark([key], e.target.checked)}
                      />
                      <b>{marker.title}</b>
                    </label>
                    <button
                      aria-label={"Bookmark " + marker.title}
                      title="Set current issue"
                      aria-pressed={here}
                      onClick={() => set({ ...state, current: marker })}
                    >
                      <Bookmark fill={here ? "currentColor" : "none"} />
                    </button>
                    <a
                      aria-label={"Find " + marker.title}
                      target="_blank"
                      rel="noreferrer"
                      href={
                        "https://www.google.com/search?q=" +
                        encodeURIComponent(
                          "site:marvel.com/comics " +
                            marker.title.split(" (")[0] +
                            " " +
                            era.years,
                        )
                      }
                    >
                      <span>Find comic</span>
                      <ArrowUpRight />
                    </a>
                  </article>
                );
              })}
            {!visible.length && (
              <p>
                {era.list.length
                  ? "No issues match your filters."
                  : "No published list in this snapshot. Use the era menu to paste issues."}
              </p>
            )}
          </div>
          <footer>
            <button disabled={!p} onClick={() => turn(p - 1)}>
              <ChevronLeft /> Previous
            </button>
            Page {p + 1} of {last + 1}
            <button disabled={p === last} onClick={() => turn(p + 1)}>
              Next <ChevronRight />
            </button>
          </footer>
        </main>
      </div>
      <dialog ref={dialog}>
        <h2>{era.title}</h2>
        <button onClick={() => bulk(true)}>Mark era read</button>
        <button onClick={() => bulk(false)}>Clear era checks</button>
        <h3>Replace this era’s list</h3>
        <textarea ref={area} placeholder="Paste one comic per line" rows={6} />
        <button
          onClick={() => {
            const lines = area
              .current!.value.split(/\r?\n/)
              .map((s) => s.trim())
              .filter(Boolean);
            if (
              lines.length &&
              confirm("Replace the list with " + lines.length + " entries?")
            ) {
              show(restore(state, { books: { [selected]: lines } }));
              area.current!.value = "";
              dialog.current?.close();
            }
          }}
        >
          Apply list
        </button>
        <button onClick={() => dialog.current?.close()}>Close</button>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
