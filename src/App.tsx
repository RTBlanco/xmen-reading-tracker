import { useEffect, useMemo, useState } from "react";
import { Header } from "./components/Header";
import { MainContent } from "./containers/MainContent";
import { Sidebar } from "./containers/Sidebar";
import { bookmarkView, defaultView } from "./issueTable";
import {
  backup,
  eras,
  load,
  restore,
  rows,
  storageKey,
  type Tracker,
} from "./model";

export function App() {
  const [tracker, setTracker] = useState(load);
  const [view, setView] = useState(() => bookmarkView(tracker));
  const [error, setError] = useState("");
  const { books, checked, current, selected } = tracker;

  const sections = useMemo(
    () => eras.map((era) => ({ ...era, list: rows(era.id, books) })),
    [books],
  );
  const stats = useMemo(
    () =>
      sections.map((era) => ({
        ...era,
        read: era.list.filter((issue) => checked[issue.key]).length,
      })),
    [sections, checked],
  );
  const era = stats.find((section) => section.id === selected)!;

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(tracker));
    } catch {
      setError("Storage unavailable. Export a backup before closing.");
    }
  }, [tracker]);

  function navigate(next: Tracker, jumpToBookmark = false) {
    setTracker(next);
    setView(jumpToBookmark ? bookmarkView(next) : defaultView);
    if (jumpToBookmark) {
      requestAnimationFrame(() =>
        document.getElementById("current")?.scrollIntoView({ block: "center" }),
      );
    }
  }

  function mark(keys: string[], read: boolean) {
    const next = { ...checked };
    for (const key of keys) {
      if (read) next[key] = true;
      else delete next[key];
    }
    setTracker({ ...tracker, checked: next });
  }

  async function importFile(file: File) {
    try {
      const next = restore(tracker, JSON.parse(await file.text()));
      if (confirm("Replace matching issue lists and merge saved checkmarks?")) {
        navigate(next, true);
        setError("");
      }
    } catch {
      setError(
        "Could not import this file. Choose an X-Men tracker JSON backup.",
      );
    }
  }

  return (
    <>
      <Header onImport={importFile} onExport={() => backup(tracker)} />
      {error && <div role="alert">{error}</div>}
      <div className="layout">
        <Sidebar
          eras={stats}
          selected={selected}
          onSelect={(id) => navigate({ ...tracker, selected: id })}
        />
        <MainContent
          era={era}
          current={current}
          checked={checked}
          view={view}
          onViewChange={setView}
          onMark={mark}
          onBookmark={(marker) => setTracker({ ...tracker, current: marker })}
          onJump={() => navigate({ ...tracker, selected: current.id }, true)}
          onReplaceList={(titles) =>
            navigate(restore(tracker, { books: { [selected]: titles } }))
          }
        />
      </div>
    </>
  );
}
