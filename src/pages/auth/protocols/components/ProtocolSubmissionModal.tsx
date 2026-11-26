import { PROTOCOL_FORM_SUBMISSION_TYPE } from '@/constants/protocols';
import { ProtocolFormParams } from '@/interface/protocol.interface';
import {
  protocolReViewQueryOptions,
  useProtocolFormReadinessQuery,
  useProtocolResubmissionMutation,
  useProtocolSubmissionMutation,
} from '@/queries/protocolQuery';
import FormElements from '@components/Form/Elements';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Card,
  Flex,
  Group,
  HoverCard,
  Radio,
  rem,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { NotificationData, notifications } from '@mantine/notifications';
import {
  IconAlertTriangleFilled,
  IconArrowNarrowRight,
  IconX,
} from '@tabler/icons-react';
import { getRouteSteps } from '@utils/protocol.utils';
import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getSubmissionRedirectPath } from '../utils';
import { ProtocolResubmissionContent } from './ProtocolResubmissionContent';

const submissionOptions = [
  {
    value: 'submit',
    name: 'Submit application',
    description:
      'Finalize and submit your application for review. Once submitted, no further edits will be possible.',
  },
  {
    value: 'save_and_submit_later',
    name: 'Save and submit Later',
    description:
      'Save your progress and come back to submit your application later. You can make changes before submission.',
  },
] as const;

type SubmissionType = (typeof submissionOptions)[number]['value'];

export default function ProtocolSubmissionModal() {
  const { id, type } = useParams<ProtocolFormParams>();
  const navigate = useNavigate();
  const [submissionType, setSubmissionType] =
    useState<SubmissionType>('submit');
  const [overallComment, setOverallComment] = useState<string>('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const readiness = useProtocolFormReadinessQuery(id as ID);
  const submitProtocol = useProtocolSubmissionMutation();
  const resubmissionProtocol = useProtocolResubmissionMutation(id as ID);

  const [, count] = useMemo(
    () =>
      getRouteSteps({
        options: {
          type: 'form',
          hasRoutingSummary: type === PROTOCOL_FORM_SUBMISSION_TYPE.INITIAL,
        },
      }),
    [],
  );

  const isResubmission =
    type === PROTOCOL_FORM_SUBMISSION_TYPE.SCREENING ||
    type === PROTOCOL_FORM_SUBMISSION_TYPE.UNDER_REVIEW;

  const isResubmissionWithAmendment =
    isResubmission || type === PROTOCOL_FORM_SUBMISSION_TYPE.AMENDMENT;

  const isDraft = submissionType === 'save_and_submit_later';
  const isSubmitBlocked =
    submissionType === 'submit' && (readiness.data?.data?.score || 0) < count;

  const handleSubmit = async () => {
    try {
      if (!isDraft && isResubmissionWithAmendment) {
        if (!overallComment.trim()) {
          setCommentError('Overall comment is required');
          return;
        }
      }
      setCommentError(null);
      if (!isDraft) {
        if (isResubmission) {
          // @ts-expect-error fix later
          await resubmissionProtocol.mutateAsync({
            overall_comment: overallComment,
          });
        } else {
          await submitProtocol.mutateAsync(
            { id, overall_comment: overallComment },
            {
              onSuccess: () => {
                queryClient.refetchQueries(
                  protocolReViewQueryOptions(id as ID),
                );
              },
            },
          );
        }
      }
      modals.close('protocol-submission-modal');
      navigate(
        getSubmissionRedirectPath(isDraft, {
          id: id as ID,
          type: type as PROTOCOL_FORM_SUBMISSION_TYPE,
        }),
      );
      const notificationOptions: Record<
        PROTOCOL_FORM_SUBMISSION_TYPE.AMENDMENT | 'default',
        NotificationData
      > = {
        [PROTOCOL_FORM_SUBMISSION_TYPE.AMENDMENT]: {
          color: 'green',
          title: 'Submitted',
          message: 'Amendment request submitted successfully.',
        },
        default: {
          color: 'green',
          title: `Protocol ${isDraft ? 'Saved to Draft' : 'Submitted'}`,
          message: isDraft
            ? `Your progress is saved! Remember to submit your protocol when you're ready.`
            : `Your protocol has been successfully submitted.`,
        },
      };

      notifications.show(
        notificationOptions[type as PROTOCOL_FORM_SUBMISSION_TYPE.AMENDMENT] ||
          notificationOptions.default,
      );
    } catch (err: unknown) {
      if ((err as { error: { detail: string } }).error.detail) {
        notifications.show({
          color: 'red',
          title: 'Error',
          message: (err as { error: { detail: string } }).error.detail,
        });
      }
    }
  };

  return (
    <Card bg="white" radius="xl" p={0}>
      <Stack>
        <Stack gap={0}>
          <Group justify="space-between">
            <Text fz="body_l" fw={500}>
              You're almost there!
            </Text>
            <ActionIcon
              variant="default"
              bg="gray.1"
              size="sm"
              onClick={() => modals.close('protocol-submission-modal')}
            >
              <IconX size={16} stroke={1.5} color="gray" />
            </ActionIcon>
          </Group>
          <Title order={5} fw={600}>
            What would you like to do next?
          </Title>

          <FormElements id="submission_type" type="radiogroup">
            <Radio.Group
              value={submissionType}
              onChange={(val) => setSubmissionType(val as SubmissionType)}
            >
              <Stack pt="md" gap="xs">
                {submissionOptions.map((item) => (
                  <Radio.Card
                    key={item.value}
                    value={item.value}
                    radius="xl"
                    classNames={{
                      card:
                        item.value === submissionType
                          ? 'border-2 !border-[var(--mantine-color-blue-6)]'
                          : '',
                    }}
                  >
                    <Group wrap="nowrap" align="flex-start" p="sm" gap="xs">
                      <Radio.Indicator color="blue" />
                      <Stack gap={0}>
                        <Text size="md" fw={500}>
                          {item.name}
                        </Text>
                        <Text size="sm" c="dimmed" fw={400}>
                          {item.description}
                        </Text>
                      </Stack>
                    </Group>
                  </Radio.Card>
                ))}
                {isResubmissionWithAmendment && submissionType === 'submit' && (
                  <ProtocolResubmissionContent
                    setComment={(value) => {
                      setOverallComment(value);
                      if (value.trim()) setCommentError(null);
                    }}
                    error={commentError}
                  />
                )}
              </Stack>
            </Radio.Group>
          </FormElements>
        </Stack>

        <HoverCard
          width={232}
          shadow="md"
          radius="md"
          withArrow
          disabled={isDraft || !isSubmitBlocked}
        >
          <HoverCard.Target>
            <Group justify="flex-end">
              <Button
                fw={500}
                rightSection={<IconArrowNarrowRight size={24} />}
                type="submit"
                w="fit-content"
                size="md"
                onClick={handleSubmit}
                disabled={isSubmitBlocked}
              >
                {((): string => {
                  if (isDraft) return 'Save Progress';
                  if (type === PROTOCOL_FORM_SUBMISSION_TYPE.AMENDMENT)
                    return 'Submit Amendment';
                  return 'Confirm Submission';
                })()}
              </Button>
            </Group>
          </HoverCard.Target>

          <HoverCard.Dropdown>
            <Flex gap={rem(4)}>
              <ThemeIcon variant="transparent" c="yellow" size={rem(16)}>
                <IconAlertTriangleFilled />
              </ThemeIcon>
              <Text fw={400} size="caption_m" c="gray">
                <Text span fw={600}>
                  Your application isn’t ready for submission.{' '}
                </Text>
                Please ensure all requirements are complete. You can track your
                progress using the readiness score on the left.
              </Text>
            </Flex>
          </HoverCard.Dropdown>
        </HoverCard>
      </Stack>
    </Card>
  );
}

export function handleOpenProtocolSubmissionModal() {
  modals.open({
    modalId: 'protocol-submission-modal',
    withCloseButton: false,
    size: rem(500),
    centered: true,
    children: <ProtocolSubmissionModal />,
  });
}
