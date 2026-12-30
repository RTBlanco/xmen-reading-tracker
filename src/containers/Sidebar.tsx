import { useEffect, useRef } from "react";
import { EraItem } from "../components/EraItem";
import { ReadingProgress } from "../components/ReadingProgress";
import { eraLabel, type EraStats } from "../model";

type SidebarProps = {
  eras: EraStats[];
  selected: string;
  onSelect: (id: string) => void;
};

export function Sidebar({ eras, selected, onSelect }: SidebarProps) {
  const nav = useRef<HTMLElement>(null);
  const total = eras.reduce((sum, era) => sum + era.list.length, 0);
  const read = eras.reduce((sum, era) => sum + era.read, 0);

  useEffect(() => {
    const menu = nav.current;
    const active = menu?.querySelector<HTMLElement>("[aria-current]");
    if (menu && active)
      menu.scrollTop = active.offsetTop - menu.clientHeight / 2;
  }, [selected]);

  return (
    <aside>
      <ReadingProgress scope="collection" read={read} total={total} />
      <nav ref={nav} aria-label="Reading eras">
        {eras.map((era) => (
          <EraItem
            key={era.id}
            era={era}
            selected={era.id === selected}
            onSelect={() => onSelect(era.id)}
          />
        ))}
      </nav>
      <select
        aria-label="Choose era"
        value={selected}
        onChange={(event) => onSelect(event.target.value)}
      >
        {eras.map((era) => (
          <option key={era.id} value={era.id}>
            {eraLabel(era.id)} · {era.title}
          </option>
        ))}
      </select>
    </aside>
  );
}
