import { __IRC_REGISTRATION_TYPE__ } from '@/constants/irc';
import { IResponseError } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import { redinessScoreQueryOption } from '@configs/queries/redinessScoreQueryOption';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import { myIrcsQueryOption } from '@hooks/useMyIrcs';
import queryClient from '@libs/queryClient';
import { Button, Card, Group, Radio, Stack, Text, Title } from '@mantine/core';
import { modals } from '@mantine/modals';
import toastError from '@utils/toastError';
import { AxiosError } from 'axios';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const DraftConfirmationModal = ({ draftIrc }: { draftIrc: IRC }) => {
  const navigate = useNavigate();
  const [value, setValue] = useState('continue');
  const [loading, setLoading] = useState(false);
  const { settings } = usePlatformSettings();
  const updateIRCMutation = useFetch<'patch', IRC>(
    `/irc/${draftIrc?.id}/`,
    'patch',
    {
      enabled: !!draftIrc?.id,
    },
  );

  const data = [
    {
      value: 'continue',
      name: 'Continue registration process',
      description: `Resume your existing ${settings?.erc_name || 'IRC'} registration draft where you left off.`,
    },
    {
      value: 'start_new',
      name: draftIrc?.is_new_irc
        ? 'Switch to Onboarding'
        : 'Switch to New Registration',
      description: `Switch your current draft to ${
        draftIrc?.is_new_irc ? 'onboarding' : 'new registration'
      } and continue where you left off.`,
    },
  ];

  async function handleSubmit() {
    try {
      if (value === 'continue') {
        modals.close('draft-confirmation-modal');
        queryClient.refetchQueries(
          redinessScoreQueryOption(String(draftIrc?.id) || 'loading'),
        );
        navigate(
          `/irc/${draftIrc?.is_new_irc ? 'register' : 'onboard'}/institutional-profile`,
        );
      } else if (value === 'start_new') {
        setLoading(true);
        await updateIRCMutation.mutate(
          {
            request_type: draftIrc?.is_new_irc
              ? __IRC_REGISTRATION_TYPE__.ONBOARDING
              : __IRC_REGISTRATION_TYPE__.NEW_REGISTRATION,
          },
          {
            onSuccess(data) {
              queryClient.invalidateQueries(myIrcsQueryOption());
              modals.close('draft-confirmation-modal');
              navigate(
                `/irc/${data?.data?.is_new_irc ? 'register' : 'onboard'}/institutional-profile`,
              );
            },
          },
        );
      }
    } catch (error) {
      toastError((error as AxiosError).response?.data as IResponseError);
    } finally {
      if (value === 'start_new') {
        setLoading(false);
      }
    }
  }

  return (
    <Card bg="white" p={0} radius="xl">
      <Stack>
        <Stack gap={0}>
          <Text fz="body_l" fw={500}>
            Draft In Progress
          </Text>
          <Title order={5} fw={600} mt="xs" mb="sm">
            How would you like to proceed?
          </Title>
          <Radio.Group value={value} onChange={setValue}>
            <Stack gap="xs">
              {data.map((item) => (
                <Radio.Card
                  radius="xl"
                  value={item.value}
                  key={item.value}
                  onClick={() => setValue(item.value)}
                  style={
                    item.value === value
                      ? {
                          borderColor: 'var(--mantine-color-blue-filled)',
                          borderWidth: 2,
                        }
                      : {}
                  }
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
            </Stack>
          </Radio.Group>
        </Stack>
        <Group justify="flex-end" mt="md">
          <Button
            variant="default"
            onClick={() => modals.close('draft-confirmation-modal')}
            disabled={loading}
            size="md"
            fw={500}
            fz="body_s"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            loading={loading}
            size="md"
            fw={500}
            fz="body_s"
          >
            Proceed
          </Button>
        </Group>
      </Stack>
    </Card>
  );
};

export default DraftConfirmationModal;

export function handleOpenDraftConfirmationModal({
  draftIrc,
}: {
  draftIrc: IRC;
}) {
  modals.open({
    modalId: 'draft-confirmation-modal',
    size: '37%',
    radius: 'md',
    withCloseButton: false,
    centered: true,
    children: <DraftConfirmationModal draftIrc={draftIrc} />,
  });
}
