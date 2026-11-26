import { IResponse, IResponseError } from '@/interface/api.interface';
import { AUTH_DASHBOARD } from '@/route-names';
import { IRCReadinessScore } from '@/validations/irc.validation';
import FormElements from '@components/Form/Elements';
import useFetch from '@hooks/useFetch';
import { myIrcsQueryOption } from '@hooks/useMyIrcs';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import {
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
import { notifications } from '@mantine/notifications';
import {
  IconAlertTriangleFilled,
  IconArrowNarrowRight,
} from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { AxiosError } from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const IrcSubmissionModal = ({ ircId }: { ircId?: ID }) => {
  const navigate = useNavigate();
  const { type } = useParams();

  const readinessScore = useFetch<'get', IResponse<IRCReadinessScore>>(
    `/irc/${ircId}/readiness-score/`,
    'get',
    {
      enabled: !!ircId,
    },
  );

  useEffect(() => {
    if (!ircId) navigate(`/irc/${type}/institutional-profile`);
  }, [navigate, ircId]);
  const [value, setValue] = useState('');
  const data = [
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
  ];
  async function handleSubmit(value: string) {
    try {
      if (value) {
        const submissionData = {
          is_draft: value === 'save_and_submit_later' ? true : false,
        };
        const irc = await cax().patch(`/irc/${ircId}/`, submissionData);

        if (irc) {
          modals.close('irc-onboarding-submission');
          await queryClient.refetchQueries({
            queryKey: myIrcsQueryOption().queryKey,
          });
          navigate(AUTH_DASHBOARD);
          notifications.show({
            color: 'green',
            title: `IRC ${irc?.data?.data?.is_new_irc ? 'Registration' : 'Onboarding'} ${value === 'save_and_submit_later' ? 'Saved to Draft' : 'Submittted'}`,
            message:
              value === 'save_and_submit_later'
                ? `Your progress is saved! Remember to submit your IRC ${irc?.data?.data?.is_new_irc ? 'registration' : 'onboarding'} ${irc?.data?.data?.name ? 'request for ' + irc?.data?.data?.name : ''}  when you're ready.`
                : `Your IRC ${irc?.data?.data?.is_new_irc ? 'registration' : 'onboarding'} request for ${irc?.data?.data?.name} has been successfully submitted and is under review.`,
          });
        }
      }
    } catch (error) {
      toastError((error as AxiosError).response?.data as IResponseError);
    }
  }
  const ircSubmissionCondition =
    value === 'submit' &&
    readinessScore?.data?.data?.score &&
    readinessScore?.data?.data?.score < 5
      ? true
      : value === 'save_and_submit_later' ||
          (value === 'submit' && readinessScore?.data?.data?.score === 5)
        ? false
        : true;

  return (
    <Card bg="white" radius="xl">
      <Stack>
        <Stack gap={0}>
          <Text fz="body_l" fw={500}>
            You're almost there!
          </Text>
          <Title order={5} fw={600}>
            What would you like to do next?
          </Title>
          <FormElements id="submission_type" type="radiogroup">
            <Radio.Group>
              <Stack pt="md" gap="xs">
                {data.map((item) => (
                  <Radio.Card
                    radius="xl"
                    value={item.value}
                    key={item.value}
                    onClick={() => setValue(item.value)}
                    style={
                      item.value === value
                        ? {
                            borderColor: 'blue',
                            borderWidth: 2,
                          }
                        : {}
                    }
                  >
                    <Group wrap="nowrap" align="flex-start" p={'sm'} gap={'xs'}>
                      <Radio.Indicator color={'blue'} />
                      <Stack gap={0}>
                        <Text size="md" fw={500}>
                          {item.name}
                        </Text>
                        <Text size="sm" c={'dimmed'} fw={400}>
                          {item.description}
                        </Text>
                      </Stack>
                    </Group>
                  </Radio.Card>
                ))}
              </Stack>
            </Radio.Group>
          </FormElements>
        </Stack>
        <Group justify="flex-end">
          <HoverCard
            width={232}
            shadow="md"
            radius="md"
            withArrow
            disabled={
              (value === 'save_and_submit_later' && true) ||
              readinessScore?.data?.data?.score === 5
            }
          >
            <HoverCard.Target>
              <Button
                fw={500}
                rightSection={<IconArrowNarrowRight size={24} />}
                type="submit"
                w="fit-content"
                size="md"
                variant={ircSubmissionCondition ? 'light' : 'filled'}
                color={ircSubmissionCondition ? 'gray' : undefined}
                className={
                  !ircSubmissionCondition
                    ? 'cursor-pointer'
                    : 'cursor-not-allowed'
                }
                onClick={() => {
                  if (ircSubmissionCondition) return;
                  handleSubmit(value);
                }}
                // disabled={ircSubmissionCondition}
              >
                {value === 'save_and_submit_later'
                  ? 'Save Progress'
                  : 'Confirm Submission'}
              </Button>
            </HoverCard.Target>
            <HoverCard.Dropdown>
              <Flex gap={rem(4)}>
                <ThemeIcon variant="transparent" c="yellow" size={rem(16)}>
                  <IconAlertTriangleFilled />
                </ThemeIcon>
                <Text fw={400} size="caption_m" c="gray">
                  <Text span fw={600} size="caption_m">
                    Your application isn’t ready for submission.{' '}
                  </Text>
                  Before you continue, please ensure all requirements are
                  complete. You can easily track your progress using the
                  readiness score on the left.
                </Text>
              </Flex>
            </HoverCard.Dropdown>
          </HoverCard>
        </Group>
      </Stack>
    </Card>
  );
};
export default IrcSubmissionModal;
