import { Check } from "lucide-react";
import type { EraStats } from "../model";

type EraItemProps = {
  era: EraStats;
  selected: boolean;
  onSelect: () => void;
};

export function EraItem({ era, selected, onSelect }: EraItemProps) {
  const { id, title, years, read, list } = era;

  return (
    <button aria-current={selected ? "page" : undefined} onClick={onSelect}>
      <em>{id.padStart(2, "0")}</em>
      <span>
        {title}
        <sub>
          {years} · {list.length ? `${read} / ${list.length}` : "Pending"}
        </sub>
      </span>
      {read > 0 && read === list.length && <Check />}
    </button>
  );
}
