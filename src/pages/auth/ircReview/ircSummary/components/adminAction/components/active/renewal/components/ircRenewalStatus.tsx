import { RootState } from '@/redux/store';
import useFetch from '@hooks/useFetch';
import { ircQueryOption } from '@hooks/useIrc';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Box,
  Button,
  Card,
  Flex,
  Group,
  rem,
  Stack,
  Text,
} from '@mantine/core';
import { IconChevronRight, IconCircleCheck } from '@tabler/icons-react';
import { useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';

export default function IrcRenewalStatus() {
  const { id } = useParams();

  const fields = [
    {
      id: 'commitment_letter',
      title: 'Commitment Letter',
      description: 'Upload updated letter signed by the head of institution.',
    },
    {
      id: 'payment_proof',
      title: 'Proof of Payment',
      description: 'Upload receipt for IRC renewal fee.',
    },
  ];

  const draftRenewal = useSelector(
    (state: RootState) => state.renewal.currentRenewal,
  );

  const isReadyForSubmission =
    draftRenewal?.commitment_letter?.length &&
    draftRenewal?.payment_proof?.length;

  const renewalSubmit = useFetch<'post', unknown>(
    `/irc/renewals/${draftRenewal?.id}/submit/`,
    'post',
    {
      onSuccess() {
        queryClient.refetchQueries({
          queryKey: ircQueryOption(id as ID).queryKey,
        });
        queryClient.refetchQueries({
          queryKey: ['/irc/renewals/'],
        });
      },
    },
  );

  function handleSubmitRenewals() {
    renewalSubmit.mutate({});
  }

  return (
    <Stack gap="xs">
      <Text fz="body_l">IRC Renewal In Progress</Text>
      <Text fz="body_s" c="dimmed">
        Our IRC is currently within its renewal window. To maintain your active
        status and avoid disruption to submissions or operations, please
        complete the following renewal steps
      </Text>
      <Stack
        // bg="green.1"
        bg={isReadyForSubmission ? 'green.1' : 'orange.1'}
        p={rem(8)}
        gap={rem(6)}
        style={(theme) => ({
          border: '1px solid transparent',
          borderRadius: theme.radius.lg,
          borderColor: isReadyForSubmission
            ? theme.colors.green[8]
            : theme.colors.yellow[8],
        })}
      >
        <Text
          fz="caption_l"
          fw={500}
          c={isReadyForSubmission ? 'green.8' : 'orange.8'}
        >
          Ready for Renewal Submission
        </Text>
        {fields.map((item) => (
          <Card key={item.id} radius="lg">
            <Flex justify="space-between" align="center" w="100%">
              <Group>
                {isReadyForSubmission && <IconCircleCheck color="#26BD6C" />}
                <Stack gap="0">
                  <Text fz="caption_m" fw={500}>
                    {item.title}
                  </Text>
                  <Text fz="caption_l" c="dimmed">
                    {item.description}
                  </Text>
                </Stack>
              </Group>
              {isReadyForSubmission ? (
                <Box />
              ) : (
                <ActionIcon
                  radius="lg"
                  bg="gray.1"
                  component={Link}
                  to={`/irc/renew/institutional-profile?id=${id}`}
                >
                  <IconChevronRight color="gray" size={18} />
                </ActionIcon>
              )}
            </Flex>
          </Card>
        ))}
      </Stack>
      <Flex align="flex-start">
        <Button
          data-testid="submit-renewal-button"
          rightSection={<IconChevronRight size={18} />}
          disabled={!isReadyForSubmission}
          onClick={handleSubmitRenewals}
        >
          <Text fz="body_s">Submit for Renewal</Text>
        </Button>
      </Flex>
    </Stack>
  );
}
