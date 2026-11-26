import {
  PROTOCOL_REVIEW_STATUS,
  PROTOCOL_REVIEWER_ROLES,
  PROTOCOL_REVIEWER_STATUS,
} from '@/constants/protocols';
import { IProtocolReviewer } from '@/interface/protocol.interface';
import ProfileAvatar from '@components/profile/viewProfile';
import RelativeDate from '@components/RelativeDate';
import useTranslation from '@hooks/useTranslation';
import {
  Badge,
  Box,
  Card,
  Group,
  rem,
  Stack,
  Text,
  Tooltip,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconCalendar,
  IconChevronDown,
  IconChevronUp,
  ReactNode,
} from '@tabler/icons-react';
import { formatDate, isPastDate } from '@utils/date.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { PropsWithChildren } from 'react';
import { useSearchParams } from 'react-router-dom';
import ReviewerDecisionBadge from '../reviewSummary/components/protocolReviewers/components/ReviewerDecisionBadge';
import ReviewerPaymentSummary from '../reviewSummary/components/protocolReviewers/components/ReviewerPaymentSummary';
import { handleOpenUpdateReviewerDeadlineModal } from '../reviewSummary/components/reviewers/components/UpdateReviewerDeadlineModal';
import useReviewSummary from '../reviewSummary/hooks/useReviewSummary';
import { getReviewStatusStyles } from '../utils/reviewerProfileUtils';

export interface ReviewerProfileWrapperProps {
  data: IProtocolReviewer;
  profileAction?: ReactNode;
  showCollapsible?: boolean;
}

export default function ReviewerProfileWrapper({
  data,
  profileAction,
  showCollapsible = true,
  children,
}: PropsWithChildren<ReviewerProfileWrapperProps>) {
  const [searchParams] = useSearchParams();
  const isDefaultOpen =
    searchParams.get('review_submitted') &&
    data.reviewer_role === PROTOCOL_REVIEWER_ROLES.ASSISTANT_SECRETARY &&
    data.reviewer_status === PROTOCOL_REVIEWER_STATUS.ACCEPTED;

  const { t } = useTranslation();
  const [opened, { toggle }] = useDisclosure(isDefaultOpen ? true : false);
  const isActive = data?.reviewer_status === PROTOCOL_REVIEWER_STATUS.ACCEPTED;
  const isInactive: boolean = [
    PROTOCOL_REVIEWER_STATUS.INACTIVE,
    PROTOCOL_REVIEWER_STATUS.UNASSIGNED,
    PROTOCOL_REVIEWER_STATUS.DECLINED,
  ].includes(data?.reviewer_status);
  const { isAdminSecretaryRole } = useReviewSummary();
  const isReviewer = data?.reviewer_role === PROTOCOL_REVIEWER_ROLES.REVIEWER;

  const canUpdateReviewerDeadline =
    isReviewer && isActive && isAdminSecretaryRole;

  return (
    <Card
      shadow="xs"
      radius="xl"
      bg={isInactive ? 'red.1' : 'white'}
      withBorder
      className={
        isInactive ? `border border-red-400` : `border border-gray-300`
      }
    >
      <Stack gap="sm">
        <Group justify="space-between" align="flex-start">
          <Group gap={rem(8)} align="flex-start">
            <ProfileAvatar
              userId={data?.reviewer}
              radius="full"
              name={data?.reviewer_name || '-'}
              detailsSlot={
                <Text size="caption_m" fw={400} c="dimmed">
                  {data?.reviewer_email || '-'}
                </Text>
              }
            />
            {!!data?.is_external && (
              <Badge tt="none" radius="lg" fw={500} c="purple.9" bg="purple.1">
                {data?.is_external}
              </Badge>
            )}
          </Group>
          <Group gap={rem(8)} justify="flex-end">
            {!!data?.is_reassigned && (
              <Badge tt="none" radius="lg" fw={500} c="teal.9" bg="teal.1">
                Reassigned
              </Badge>
            )}
            {isReviewer && <ReviewerDecisionBadge reviewer={data} />}
            {!isReviewer && !!data?.status && (
              <Badge
                tt="none"
                radius="lg"
                fw={500}
                {...getReviewStatusStyles(data?.status, 'status')}
              >
                {`Review ${normalizeSnakeCase(data?.status)}`}
              </Badge>
            )}
            <Badge
              tt="none"
              radius="lg"
              c={isActive ? 'green.9' : isInactive ? 'red.7' : 'blue.9'}
              bg={isActive ? 'green.1' : isInactive ? 'red.0' : 'blue.1'}
              fw={500}
            >
              {isActive
                ? 'Active'
                : isInactive
                  ? 'Inactive'
                  : normalizeSnakeCase(data?.reviewer_status)}
            </Badge>
            {profileAction}
          </Group>
        </Group>

        {isReviewer && <ReviewerPaymentSummary reviewer={data} />}

        <Group justify="space-between">
          {showCollapsible ? (
            <Text
              fz="caption_l"
              fw={500}
              c="blue"
              className="flex gap-x-2 cursor-pointer items-center"
              onClick={toggle}
            >
              {opened ? 'Collapse details' : 'Show details'}
              {opened ? (
                <IconChevronUp color="gray" size="16px" />
              ) : (
                <IconChevronDown color="gray" size="16px" />
              )}
            </Text>
          ) : (
            <Box />
          )}
          <Group gap={rem(4)}>
            <Tooltip
              label="Update deadline for this reviewer"
              disabled={!canUpdateReviewerDeadline}
              withArrow
            >
              <Badge
                variant="default"
                size="lg"
                leftSection={<IconCalendar color="gray" size={16} />}
                tt="none"
                fw={400}
                fz="caption_l"
                {...(canUpdateReviewerDeadline && {
                  onClick: () => handleOpenUpdateReviewerDeadlineModal(data),
                  classNames: { root: 'cursor-pointer' },
                })}
                className="flex flex-row items-center"
              >
                {isReviewer ? 'Review Period' : 'Assigned Date'}
                {': '}
                <Text span c="gray" fw={500} fz="caption_l">
                  {data?.assigned_date ? formatDate(data?.assigned_date) : '-'}
                  {isReviewer &&
                    (data?.deadline ? ` - ${formatDate(data?.deadline)}` : '-')}
                </Text>
                {isReviewer &&
                  isActive &&
                  data?.status !== PROTOCOL_REVIEW_STATUS.COMPLETED &&
                  !!data?.deadline && (
                    <RelativeDate
                      date={data.deadline}
                      prefix={` · ${t(
                        'protocolReview.tabs.review.tabs.reviewSummary.management.duePrefix',
                      )}`}
                      fz="caption_l"
                      fw={500}
                      c={isPastDate(data.deadline) ? 'red.7' : 'gray.7'}
                    />
                  )}
              </Badge>
            </Tooltip>
            {!!data?.review_submitted_date && (
              <Card
                variant="default"
                shadow="none"
                radius="xl"
                py={rem(2)}
                px={rem(4)}
                withBorder
              >
                <Group gap={rem(4)}>
                  <IconCalendar color="gray" size={16} />
                  <Text fw={400} fz="caption_l" c="gray.9">
                    Review Submission Date:
                  </Text>
                  <RelativeDate
                    date={data?.review_submitted_date}
                    c="gray"
                    fw={500}
                    fz="caption_l"
                  />
                </Group>
              </Card>
            )}
          </Group>
        </Group>
        {showCollapsible && opened && children}
      </Stack>
    </Card>
  );
}
