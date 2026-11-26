import FlaggedComments from './flaggedComments';

type ReviewSummaryBaseProps = Record<string, unknown>;

export default function ReviewSummaryBase(_props: ReviewSummaryBaseProps) {
  return <FlaggedComments />;
}
