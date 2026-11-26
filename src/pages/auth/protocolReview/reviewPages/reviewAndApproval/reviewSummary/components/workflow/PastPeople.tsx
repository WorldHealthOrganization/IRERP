import { IProtocolReviewer } from '@/interface/protocol.interface';
import useTranslation from '@hooks/useTranslation';
import { Avatar, Group, rem, Stack, Text } from '@mantine/core';
import { compareDates, formatDate } from '@utils/date.utils';
import {
  getReviewerState,
  TReviewerState,
} from '../protocolReviewers/helpers/reviewerState';
import { WORKFLOW } from './WorkflowStep';

const HISTORY = `${WORKFLOW}.history`;

export const isPastPerson = (state: TReviewerState) =>
  state === 'declined' || state === 'removed';

export const leftOn = (data: IProtocolReviewer) =>
  data.unassigned_at || data.updated_at;

const reasonOf = (data: IProtocolReviewer, state: TReviewerState) =>
  state === 'removed' ? data.unassign_remarks : data.reviewer_comment;

export function getPastPeople(reviewers: IProtocolReviewer[]) {
  return reviewers
    .map((data) => ({ data, state: getReviewerState(data) }))
    .filter(({ state }) => isPastPerson(state))
    .sort((a, b) => compareDates(leftOn(b.data), leftOn(a.data)));
}

export function PastPersonDetail({ data }: { data: IProtocolReviewer }) {
  const { t } = useTranslation();
  const state = getReviewerState(data);
  const date = leftOn(data);
  const reason = reasonOf(data, state);
  return (
    <>
      <Text fz="caption_m" c="dimmed">
        {date
          ? t(`${HISTORY}.on`, {
              state: t(`${WORKFLOW}.personState.${state}`),
              date: formatDate(date),
            })
          : t(`${WORKFLOW}.personState.${state}`)}
      </Text>
      {reason && (
        <Text fz="caption_m" c="dimmed" className="whitespace-pre-wrap">
          {t(`${HISTORY}.reason`, { reason })}
        </Text>
      )}
    </>
  );
}

export default function PastPeople({
  reviewers,
}: {
  reviewers: IProtocolReviewer[];
}) {
  const { t } = useTranslation();
  const past = getPastPeople(reviewers);
  if (!past.length) return null;

  return (
    <Stack gap="xs" data-testid="past-people">
      <Text fz="caption_l" fw={500} c="dimmed">
        {t(`${HISTORY}.title`, { count: past.length })}
      </Text>
      {past.map(({ data }) => (
        <Group
          key={data.id}
          gap="sm"
          wrap="nowrap"
          align="flex-start"
          p="sm"
          bg="gray.0"
          style={{ borderRadius: rem(8) }}
          data-testid="past-person"
        >
          <Avatar
            name={data.reviewer_name}
            color="gray"
            radius="xl"
            size={32}
          />
          <Stack gap={2} style={{ minWidth: 0, flex: 1 }}>
            <Text fz="caption_l" fw={500} c="dark.6" truncate>
              {data.reviewer_name}
            </Text>
            <PastPersonDetail data={data} />
          </Stack>
        </Group>
      ))}
    </Stack>
  );
}
