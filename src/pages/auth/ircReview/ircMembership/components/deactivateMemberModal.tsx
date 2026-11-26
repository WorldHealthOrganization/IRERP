import { IRCMember } from '@/validations/irc.validation';
import { redinessScoreQueryOption } from '@configs/queries/redinessScoreQueryOption';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Group,
  rem,
  Stack,
  Text,
  Textarea,
} from '@mantine/core';
import { isNotEmpty, useForm } from '@mantine/form';
import { useSessionStorage } from '@mantine/hooks';
import { modals } from '@mantine/modals';
import { IconX } from '@tabler/icons-react';
import { UseQueryResult } from '@tanstack/react-query';
import { prettyJoin } from '@utils/stringUtils';
import { useParams } from 'react-router-dom';

interface MembershipDeactivateModalInterface {
  member: IRCMember;
  postApproval?: boolean;
  refetchValidation?: UseQueryResult['refetch'];
  onSuccess?: () => void;
  isNew?: boolean;
}

export default function DeactivateMemberModal({
  member,
  onSuccess,
  refetchValidation,
}: MembershipDeactivateModalInterface) {
  const { id } = useParams();
  const [IRERP_NEW_IRC] = useSessionStorage({ key: 'IRERP_NEW_IRC' });
  const form = useForm<{ reason: string }>({
    mode: 'uncontrolled',
    validate: {
      reason: isNotEmpty('Please provide a reason for deactivation'),
    },
  });

  const deactivateMember = useFetch<'post', unknown>(
    `/irc/members/${member?.id}/deactivate/`,
    'post',
    {
      onSuccess() {
        queryClient.invalidateQueries({
          queryKey: ['/irc/members/', `irc=${IRERP_NEW_IRC}`],
        });
        queryClient.refetchQueries({
          queryKey: [`/irc/${id}/membership-validation/`],
          exact: false,
        });

        queryClient.refetchQueries(
          redinessScoreQueryOption(IRERP_NEW_IRC ?? 'loading'),
        );
        onSuccess?.();
        modals.close('membershipDeactivateModal');
        refetchValidation?.();
      },
    },
  );

  function handleDeactivateMember(values: { reason: string }) {
    deactivateMember.mutate(values);
  }

  return (
    <Stack
      component="form"
      // @ts-expect-error component is form not div
      onSubmit={form.onSubmit(handleDeactivateMember)}
    >
      <Group justify="space-between" align="flex-start">
        <Group mb={rem(4)}>
          <Text fz="body_l" fw={500} data-testid="modal-header">
            Deactivate Member
          </Text>
        </Group>

        <ActionIcon
          data-testid="close-modal-button"
          radius="xxl"
          variant="light"
          c="dimmed"
          size={24}
          onClick={() => modals.close('membershipDeactivateModal')}
        >
          <IconX size={14} stroke={2} />
        </ActionIcon>
      </Group>

      <Stack gap={0}>
        <Text fz="body_s" c="dimmed">
          <strong>
            {prettyJoin(
              member?.profile?.first_name as string,
              member?.profile?.middle_name as string,
              member?.profile?.last_name as string,
            )}
          </strong>{' '}
          will be deactivated and lose access to this IRC.
        </Text>
        <Text c="dimmed">No data will be lost.</Text>
        <Text my="lg" fw={700} fz="body_s" c="dimmed">
          Are you sure you want to proceed?
        </Text>

        <Textarea
          data-testid="deactivation-reason"
          label="Please provide a reason for deactivation"
          id="reason"
          placeholder="E.g., User is inactive for an extended period, No longer part of the institution, Violation of IRC guidelines."
          rows={5}
          mb="md"
          autosize={false}
          styles={{
            input: {
              height: '120px',
              overflow: 'auto',
            },
          }}
          {...form.getInputProps('reason')}
          resize="vertical"
          required
        />
      </Stack>

      <Group justify="flex-end">
        <Button
          variant="light"
          fz="caption_l"
          onClick={() => modals.close('membershipDeactivateModal')}
        >
          Cancel & Keep Member Active
        </Button>
        <Button
          type="submit"
          bg="red.7"
          fz="caption_l"
          data-testid="deactivate-button"
        >
          Deactivate Member
        </Button>
      </Group>
    </Stack>
  );
}
