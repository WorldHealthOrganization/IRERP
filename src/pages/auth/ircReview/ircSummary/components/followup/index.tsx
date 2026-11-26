import { IResponse, IResponseError } from '@/interface/api.interface';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import useIrc, { ircQueryOption } from '@hooks/useIrc';
import queryClient from '@libs/queryClient';
import { Box, Button, HoverCard, rem, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import useFollowUps, {
  followUpsQueryOption,
} from '@pages/auth/ircReview/hooks/useFollowUps';
import { IconArrowRight } from '@tabler/icons-react';
import { isEmptyArray, isNotEmptyArray } from '@utils/array.utils';
import { useRolePermission } from '@utils/rolePermissions';
import toastError from '@utils/toastError';
import { AxiosError } from 'axios';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import FollowUpsUpdateSubmitModal from './components/FollowUpsUpdateSubmitModal';
import FollowUpMarkedItem from './FollowUpMarkedItem';

const Followup = () => {
  const { id } = useParams();
  const { isSuperAdmin, role } = useRolePermission({ ircId: id });
  const { settings } = usePlatformSettings();
  const ircDetails = useIrc({ ircId: id as ID, options: { enabled: !!id } });
  const followUps = useFollowUps({
    irc: id as ID,
    isSuperAdmin,
    isRenewal: ircDetails?.data?.data?.under_renewal,
    options: { enabled: !!ircDetails?.data },
  });
  const [isSubmitting, setSubmitting] = useState(false);

  const activeFollowUps = isSuperAdmin
    ? followUps.pendingFollowUps
    : followUps.pendingFollowUps.concat(followUps.fixedFollowUps);

  const submitFollowUp = useFetch<'post', IResponse<Record<string, unknown>>>(
    `/irc/${id}/follow-up/`,
    'post',
    {
      onSuccess: () => {
        queryClient.refetchQueries({
          queryKey: ircQueryOption(id as ID).queryKey,
        });
        queryClient.refetchQueries({
          queryKey: [`/irc/${id}/system-validation/`],
        });
        queryClient.invalidateQueries({
          queryKey: ['/irc/activity-timelines/', `irc=${id}`],
          refetchType: 'all',
        });
        queryClient.refetchQueries({
          queryKey: followUpsQueryOption({
            irc: id as ID,
            isSuperAdmin,
            isRenewal: ircDetails?.data?.data?.under_renewal,
          }).queryKey,
        });

        notifications.show({
          color: 'green',
          title: 'Additional details requested',
          message: `Follow-up items for '${ircDetails?.data?.data?.name}' have been successfully sent to the ${settings?.erc_name} Admin for review.`,
        });
      },
    },
  );
  async function handleFollowUpSubmission() {
    try {
      setSubmitting(true);
      await submitFollowUp.mutateAsync(null);
    } catch (error) {
      toastError((error as AxiosError).response?.data as IResponseError);
    } finally {
      setSubmitting(false);
    }
  }
  const isIRCAdmin = ['secretary_admin', 'admin'].includes(role);

  if ((isSuperAdmin || isIRCAdmin) && isEmptyArray(activeFollowUps)) return;

  return (
    <>
      <FollowUpMarkedItem
        data-testid="followup-container"
        followUps={activeFollowUps.sort((a, b) => {
          if ('id' in a && 'id' in b && a.id && b.id) {
            return b.id - a.id;
          }
          return 0;
        })}
        isFollowUpsLoading={followUps.isLoading}
      />
      <HoverCard
        data-testid="followup-hovercard"
        width={280}
        shadow="md"
        radius={'xl'}
        position="bottom-start"
        withArrow
        {...(isSuperAdmin
          ? {
              disabled: !isNotEmptyArray(followUps.fixedFollowUps),
            }
          : {
              disabled: !isNotEmptyArray(followUps.pendingFollowUps),
            })}
      >
        <HoverCard.Target>
          <Box pos={'relative'} my="md">
            <Button
              fw={500}
              fs={'body_s'}
              w="fit-content"
              data-testid="followup-submit-button"
              size="lg"
              {...(isSuperAdmin && {
                loading: isSubmitting,
              })}
              onClick={() =>
                isSuperAdmin
                  ? handleFollowUpSubmission()
                  : modals.open({
                      modalId: 'follow-ups-update-submit-modal',
                      size: 'md',
                      children: <FollowUpsUpdateSubmitModal />,
                      centered: true,
                      padding: rem(24),
                      withCloseButton: false,
                    })
              }
              rightSection={<IconArrowRight size={16} />}
              {...(isSuperAdmin
                ? {
                    disabled:
                      isNotEmptyArray(followUps.fixedFollowUps) || isSubmitting,
                  }
                : {
                    disabled: isNotEmptyArray(followUps.pendingFollowUps),
                  })}
            >
              {isSuperAdmin
                ? `Send Follow-Up Items to ${settings?.erc_name} Admin`
                : 'Submit Updates for Review'}
            </Button>
          </Box>
        </HoverCard.Target>
        <HoverCard.Dropdown>
          <Text fw={300} size="xs" c="gray">
            {isSuperAdmin && isNotEmptyArray(followUps.fixedFollowUps)
              ? 'The following items require action before the submission can proceed. Items are grouped by responsibility for clarity.'
              : 'The following items require action before the submission can proceed. Items are grouped by responsibility for clarity.'}
          </Text>
        </HoverCard.Dropdown>
      </HoverCard>
    </>
  );
};

export default Followup;
