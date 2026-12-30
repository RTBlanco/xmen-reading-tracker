import { ArrowRight, Bookmark } from "lucide-react";
import { eraLabel, type Marker } from "../model";

type ReadingBannerProps = {
  current: Marker;
  onJump: () => void;
};

export function ReadingBanner({ current, onJump }: ReadingBannerProps) {
  return (
    <section>
      <div className="art" aria-hidden="true">
        X
      </div>
      <small>
        <Bookmark fill="currentColor" /> Currently reading ·{" "}
        {eraLabel(current.id)}
      </small>
      <h1>{current.title}</h1>
      <button onClick={onJump}>
        Jump to issue <ArrowRight />
      </button>
    </section>
  );
}
