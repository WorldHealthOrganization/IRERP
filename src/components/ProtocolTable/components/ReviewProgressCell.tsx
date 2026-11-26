import {
  IProtocolReviewProgress,
  IReviewProgressPerson,
  TAsstSecretaryProgressStatus,
  TReviewProgressStatus,
} from '@/interface/protocol.interface';
import {
  Anchor,
  Avatar,
  Badge,
  Divider,
  Group,
  HoverCard,
  Progress,
  rem,
  Stack,
  Text,
} from '@mantine/core';
import dayjs from 'dayjs';
import { Link, useNavigate } from 'react-router-dom';

type TStatus = TReviewProgressStatus | TAsstSecretaryProgressStatus;

/**
 * Label and colour per status, in the Reviewers page palette (blue awaiting,
 * purple in review, green completed, red declined). Circles use the soft tint.
 */
export const REVIEW_PROGRESS_STATUS: Record<
  TStatus,
  { label: string; color: string; flag?: boolean }
> = {
  submitted: { label: 'Review submitted', color: 'green' },
  completed: { label: 'Screening completed', color: 'green' },
  in_review: { label: 'Reviewing', color: 'purple' },
  working: { label: 'Screening', color: 'purple' },
  reviewed: { label: 'Reviewed', color: 'green' },
  optional: { label: 'Review optional', color: 'gray' },
  invited: { label: 'Invited, not accepted yet', color: 'blue' },
  overdue: { label: 'Overdue', color: 'orange', flag: true },
  declined: { label: 'Declined', color: 'red', flag: true },
  awaiting_reassign: {
    label: 'Review submitted (before resubmission)',
    color: 'green',
  },
};

/** Shown for a status the backend sends that isn't mapped above */
const UNKNOWN_STATUS = { label: 'Unknown', color: 'gray' };

export const getReviewProgressStatus = (status: string) =>
  REVIEW_PROGRESS_STATUS[status as TStatus] ?? UNKNOWN_STATUS;

/** Soft tint of the Reviewers page: dark text on the lightest shade */
export const softTint = (color: string) => ({
  placeholder: {
    background: `var(--mantine-color-${color}-1)`,
    color: `var(--mantine-color-${color}-8)`,
  },
});

const MAX_AVATARS = 4;
const dateFormat = import.meta.env.VITE_DATE_FORMAT;
const formatDate = (value: string | null) =>
  value && dayjs(value).isValid() ? dayjs(value).format(dateFormat) : null;

/** "Sita Rai" -> "SR" */
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

function Detail({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <Group gap="xs" justify="space-between" wrap="nowrap">
      <Text fz="xs" c="dimmed">
        {label}
      </Text>
      <Text fz="xs" c="black">
        {value}
      </Text>
    </Group>
  );
}

function PersonCircle({
  person,
  role,
  href,
}: {
  person: IReviewProgressPerson<TStatus>;
  role: string;
  /** Reviewer details page (review and payment history) */
  href?: string;
}) {
  const navigate = useNavigate();
  const { label, color } = getReviewProgressStatus(person.status);
  return (
    <HoverCard
      width={rem(240)}
      position="bottom"
      withArrow
      shadow="md"
      openDelay={150}
    >
      <HoverCard.Target>
        <Avatar
          size={24}
          radius="xl"
          styles={softTint(color)}
          fz={9}
          fw={600}
          data-testid="review-progress-avatar"
          data-status={person.status}
          aria-label={`${role}: ${person.name}, ${label}`}
          role={href ? 'link' : undefined}
          onClick={(e) => {
            e.stopPropagation();
            if (href) navigate(href);
          }}
          style={{ cursor: href ? 'pointer' : 'default' }}
        >
          {initials(person.name)}
        </Avatar>
      </HoverCard.Target>
      <HoverCard.Dropdown onClick={(e) => e.stopPropagation()}>
        <Stack gap={6} data-testid="review-progress-card">
          <Group gap="xs" wrap="nowrap">
            <Avatar
              src={person.image || undefined}
              size={36}
              radius="xl"
              color="gray"
              imageProps={{ loading: 'lazy' }}
            >
              {initials(person.name)}
            </Avatar>
            <Stack gap={0}>
              <Text fz="caption_l" fw={600} c="black">
                {person.name}
              </Text>
              <Text fz="xs" c="dimmed">
                {role}
              </Text>
            </Stack>
          </Group>
          <Badge
            size="sm"
            variant="light"
            color={color}
            tt="none"
            w="fit-content"
          >
            {label}
          </Badge>
          <Divider />
          <Detail label="Assigned" value={formatDate(person.assigned_date)} />
          <Detail label="Deadline" value={formatDate(person.deadline)} />
          <Detail label="Submitted" value={formatDate(person.submitted_date)} />
          {/* Assistant secretaries screen and comment; they don't decide. */}
          {role !== 'Assistant Secretary' && (
            <Detail label="Decision" value={person.decision} />
          )}
          {href && (
            <Text fz="xs" c="blue" fw={500}>
              Click to view review and payment history
            </Text>
          )}
        </Stack>
      </HoverCard.Dropdown>
    </HoverCard>
  );
}

/**
 * Who is on the protocol in the current round (assistant secretary and
 * reviewers) as initials circles, "submitted/total" and a progress bar;
 * hover a circle for that person's review details.
 */
export default function ReviewProgressCell({
  progress,
  getReviewerHref,
}: {
  progress?: IProtocolReviewProgress | null;
  /** Reviewer details page of a reviewer (not the assistant secretary) */
  getReviewerHref?: (profileId: IReviewProgressPerson['profile_id']) => string;
}) {
  const asst = progress?.asst_secretary;
  const reviewers = progress?.reviewers ?? [];
  if (!asst && reviewers.length === 0) {
    return (
      <Text fz="xs" c="dimmed" data-testid="review-progress-unassigned">
        Unassigned
      </Text>
    );
  }

  const people: {
    person: IReviewProgressPerson<TStatus>;
    role: string;
    href?: string;
  }[] = [
    ...(asst ? [{ person: asst, role: 'Assistant Secretary' }] : []),
    ...reviewers.map((person) => ({
      person,
      role: 'Reviewer',
      href: getReviewerHref?.(person.profile_id),
    })),
  ];
  // Keep the cell narrow: the rest are listed in the "+N" card
  const visible = people.slice(0, MAX_AVATARS);
  const hidden = people.slice(MAX_AVATARS);
  const submitted = progress?.submitted ?? 0;
  const total = progress?.total ?? 0;

  return (
    <Stack gap={6} w={rem(100)} data-testid="review-progress">
      <Group gap={6} wrap="nowrap">
        <Avatar.Group spacing={4}>
          {visible.map(({ person, role, href }, index) => (
            <PersonCircle
              key={`${person.profile_id}-${index}`}
              person={person}
              role={role}
              href={href}
            />
          ))}
          {hidden.length > 0 && (
            <HoverCard width={rem(240)} position="bottom" withArrow shadow="md">
              <HoverCard.Target>
                <Avatar
                  size={24}
                  radius="xl"
                  fz={9}
                  fw={600}
                  onClick={(e) => e.stopPropagation()}
                  style={{ cursor: 'pointer' }}
                >
                  +{hidden.length}
                </Avatar>
              </HoverCard.Target>
              <HoverCard.Dropdown onClick={(e) => e.stopPropagation()}>
                <Stack gap={6}>
                  {hidden.map(({ person, role, href }, index) => (
                    <Group
                      key={`${person.profile_id}-${index}`}
                      justify="space-between"
                      wrap="nowrap"
                    >
                      <Stack gap={0}>
                        {href ? (
                          <Anchor component={Link} to={href} fz="caption_l">
                            {person.name}
                          </Anchor>
                        ) : (
                          <Text fz="caption_l" c="black">
                            {person.name}
                          </Text>
                        )}
                        <Text fz="xs" c="dimmed">
                          {role}
                        </Text>
                      </Stack>
                      <Badge
                        size="xs"
                        variant="light"
                        color={getReviewProgressStatus(person.status).color}
                        tt="none"
                      >
                        {getReviewProgressStatus(person.status).label}
                      </Badge>
                    </Group>
                  ))}
                </Stack>
              </HoverCard.Dropdown>
            </HoverCard>
          )}
        </Avatar.Group>
        {total > 0 && (
          <Text fz="xs" fw={500} c="black" style={{ whiteSpace: 'nowrap' }}>
            {submitted}/{total}
          </Text>
        )}
      </Group>
      {total > 0 && (
        <Progress
          value={(submitted / total) * 100}
          size={4}
          radius="xl"
          color="teal"
          aria-label={`${submitted} of ${total} reviews submitted`}
        />
      )}
    </Stack>
  );
}
