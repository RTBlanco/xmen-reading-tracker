import { useRef } from "react";
import { ArrowUpRight, BookOpen, MoreHorizontal } from "lucide-react";
import { eraLabel, type EraStats } from "../model";

type EraHeaderProps = {
  era: EraStats;
  onMarkAll: (read: boolean) => void;
  onReplaceList: (titles: string[]) => void;
};

export function EraHeader({ era, onMarkAll, onReplaceList }: EraHeaderProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);

  function markAll(read: boolean) {
    const action = read ? "Mark all entries read in" : "Clear all checks in";
    if (confirm(`${action} ${era.title}?`)) onMarkAll(read);
    dialog.current?.close();
  }

  function applyList() {
    const input = textarea.current;
    if (!input) return;
    const titles = input.value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (
      titles.length &&
      confirm(`Replace the list with ${titles.length} entries?`)
    ) {
      onReplaceList(titles);
      input.value = "";
      dialog.current?.close();
    }
  }

  return (
    <>
      <div className="heading">
        <div>
          <small>
            {eraLabel(era.id)} &nbsp; / &nbsp; {era.years}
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
      <dialog ref={dialog}>
        <h2>{era.title}</h2>
        <button onClick={() => markAll(true)}>Mark era read</button>
        <button onClick={() => markAll(false)}>Clear era checks</button>
        <h3>Replace this era’s list</h3>
        <textarea
          ref={textarea}
          placeholder="Paste one comic per line"
          rows={6}
        />
        <button onClick={applyList}>Apply list</button>
        <button onClick={() => dialog.current?.close()}>Close</button>
      </dialog>
    </>
  );
}
