import initialSubmissionImage from '@/assets/ircReview/submission-review.png';
import { PROTOCOL_STATUS } from '@/constants/protocols';
import { Card, CardProps, Image, rem, Stack, Text } from '@mantine/core';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';

interface StatusCardProps {
  title?: string;
  status?: PROTOCOL_STATUS;
  description: string;
  image?: string;
  additionalContent?: React.ReactNode;
  styleProps?: {
    containerProps?: CardProps;
  };
}

export default function StatusCard(props: StatusCardProps) {
  const titles: Record<PROTOCOL_STATUS, string> = {
    [PROTOCOL_STATUS.INITIAL_SCREENING]: 'Initial Submission',
    [PROTOCOL_STATUS.APPROVED]: 'Protocol Approved',
    [PROTOCOL_STATUS.REJECTED]: 'Protocol Rejected',
    [PROTOCOL_STATUS.DRAFT]: 'Protocol Draft',
    [PROTOCOL_STATUS.PENDING_APPROVAL]: 'Protocol Pending Approval',
    [PROTOCOL_STATUS.UNDER_REVIEW]: 'Protocol Under Review',
    [PROTOCOL_STATUS.WITHDRAWN]: 'Protocol Withdrawn',
    [PROTOCOL_STATUS.COMPLETED]: 'Protocol Completed',
    [PROTOCOL_STATUS.IN_PROGRESS]: 'Protocol In Progress',
    [PROTOCOL_STATUS.REVIEW_COMPLETED]: 'Protocol Review Completed',
    [PROTOCOL_STATUS.SUSPENDED]: 'Protocol Suspended',
    [PROTOCOL_STATUS.TERMINATED]: 'Protocol Terminated',
    [PROTOCOL_STATUS.IN_ACTIVE]: 'Protocol Inactive',
    [PROTOCOL_STATUS.RESUBMISSION_REQUESTED]: 'Resubmission Requested',
    [PROTOCOL_STATUS.SHARED]: 'Protocol Shared',
  };
  return (
    <>
      <Card
        py={rem(50)}
        radius="lg"
        shadow="none"
        bg="transparent"
        {...props.styleProps?.containerProps}
      >
        <Stack justify="center" align="center" py="lg" gap={rem(8)}>
          <Image
            src={props?.image || initialSubmissionImage}
            alt={props?.status}
            h={90}
            w={90}
          />
          <Text fz="body_l" fw={500} ta="center" c="orange.7">
            {props.status
              ? normalizeSnakeCase(titles[props.status])
              : props.title}
          </Text>
          <Stack gap={rem(2)} justify="center" align="center">
            <Text
              ta="center"
              c={'gray'}
              fw={400}
              fz="body_s"
              w="30vw"
              mb={rem(8)}
            >
              {props.description}
            </Text>
          </Stack>
          {props?.additionalContent ? props.additionalContent : null}
        </Stack>
      </Card>
    </>
  );
}
