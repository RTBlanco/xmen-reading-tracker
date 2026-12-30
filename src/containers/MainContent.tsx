import { EraHeader } from "../components/EraHeader";
import { IssueTable, type IssueTableProps } from "../components/IssueTable";
import { ReadingBanner } from "../components/ReadingBanner";
import { ReadingProgress } from "../components/ReadingProgress";

type MainContentProps = IssueTableProps & {
  onJump: () => void;
  onReplaceList: (titles: string[]) => void;
};

export function MainContent({
  onJump,
  onReplaceList,
  ...tableProps
}: MainContentProps) {
  const { era, current, onMark } = tableProps;

  return (
    <main>
      <ReadingBanner current={current} onJump={onJump} />
      <EraHeader
        era={era}
        onMarkAll={(read) =>
          onMark(
            era.list.map((issue) => issue.key),
            read,
          )
        }
        onReplaceList={onReplaceList}
      />
      <ReadingProgress scope="era" read={era.read} total={era.list.length} />
      <IssueTable {...tableProps} />
    </main>
  );
}
