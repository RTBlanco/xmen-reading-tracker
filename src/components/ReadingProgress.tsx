type ReadingProgressProps = {
  scope: "collection" | "era";
  read: number;
  total: number;
};

export function ReadingProgress({ scope, read, total }: ReadingProgressProps) {
  const bar = (
    <progress
      aria-label={scope === "collection" ? "Entire collection" : "Selected era"}
      value={read}
      max={total || 1}
    />
  );

  if (scope === "collection") {
    return (
      <div className="summary">
        <small>Entire collection</small>
        <b>
          {read.toLocaleString()} / {total.toLocaleString()} read
        </b>
        {bar}
      </div>
    );
  }

  return (
    <div className="meter">
      {bar}
      {read} of {total} read
    </div>
  );
}
