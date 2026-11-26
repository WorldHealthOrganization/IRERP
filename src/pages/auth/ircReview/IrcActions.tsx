import { type IListReponse } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import { type RootState } from '@/redux/store';
import { type TAppSetting } from '@/validations/appSetting.validation';
import { type TSystemValidationIssues } from '@/validations/systemIssues.validation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import { Button, Group, HoverCard, rem, Stack, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  IconCircleCheck,
  IconClockHour8,
  IconEdit,
  IconX,
} from '@tabler/icons-react';
import { getIrcStatus, IRCSTATUS } from '@utils/irc.utils';
import { useRolePermission } from '@utils/rolePermissions';
import spreadOnCondition from '@utils/spreadOnCondition';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import ApplicationApproveModal from './ApplicationApproveModal';
import ApplicationDeclineModal from './ApplicationDeclineModal';
import IRCMenu from './components/IRCMenu';
import useFollowUps from './hooks/useFollowUps';

const IrcActions = ({ irc }: { irc: IRC }) => {
  const navigate = useNavigate();
  const { settings } = usePlatformSettings();
  const { checkPermission, isSuperAdmin } = useRolePermission({
    ircId: irc.id,
  });
  const currentRenewal = useSelector(
    (state: RootState) => state.renewal.currentRenewal,
  );
  const ircStatus = getIrcStatus(irc);
  const { pendingFollowUps, fixedFollowUps } = useFollowUps({
    irc: irc.id,
    isSuperAdmin: false,
    all: true,
    isRenewal: irc?.under_renewal,
    options: {
      enabled: !!irc.id,
    },
  });

  const systemValidationIssues = useFetch<
    'get',
    IListReponse<TSystemValidationIssues>
  >(`/irc/${irc.id}/system-validation/`, 'get', {
    enabled: !!irc.id,
  });

  const featureFlags = useFetch<'get', IListReponse<TAppSetting>>(
    `/app-settings/`,
    'get',
    {
      enabled: ircStatus?.includes(IRCSTATUS.PENDING_APPROVAL),
    },
    'limit=all',
  );

  const followUps = pendingFollowUps.concat(fixedFollowUps);

  const isApproveDisabled =
    (systemValidationIssues?.data?.data?.results &&
      systemValidationIssues?.data?.data?.results?.length > 0) ||
    followUps.length > 0 ||
    (featureFlags?.data?.data?.results?.some(
      (feature) =>
        feature.field_key === 'IRC_REQUIRE_PHYSICAL_VISIT' &&
        feature.field_value === 'true',
    ) && !irc?.completed_physical_visit
      ? true
      : false) ||
    (irc?.under_renewal && currentRenewal?.status === 'draft');

  const isDeactivateSchedule = irc.scheduled_for_deactivation;

  return (
    <>
      <Group gap={rem(10)} w="fit-content" mt={{ base: 'sm', sm: 0 }}>
        {isSuperAdmin &&
          (ircStatus?.includes(IRCSTATUS.PENDING_APPROVAL) ||
            irc?.under_renewal) && (
            <>
              <Button
                color="red"
                variant="outline"
                size="md"
                data-testid="approve-button"
                fs={'body_s'}
                fw={500}
                leftSection={<IconX size={18} />}
                onClick={() =>
                  modals.open({
                    modalId: 'application-decline',
                    size: 'md',
                    padding: 0,
                    children: (
                      <ApplicationDeclineModal
                        {...spreadOnCondition(!!currentRenewal, {
                          submitMethod: 'post',
                          submitUrl: `/irc/renewals/${currentRenewal?.id}/reject/`,
                        })}
                      />
                    ),
                    centered: true,
                    withCloseButton: false,
                  })
                }
              >
                Decline
              </Button>

              <HoverCard withArrow shadow="lg" width={245} radius="md">
                <HoverCard.Target>
                  <Button
                    size="md"
                    fw={500}
                    fs={'body_s'}
                    type={isApproveDisabled ? 'button' : 'submit'}
                    variant={isApproveDisabled ? 'default' : ''}
                    c={isApproveDisabled ? 'gray.5' : 'white'}
                    leftSection={
                      isApproveDisabled ? (
                        <IconClockHour8 size={18} />
                      ) : (
                        <IconCircleCheck
                          size={18}
                          fontWeight={500}
                          color="white"
                        />
                      )
                    }
                    onClick={() =>
                      !isApproveDisabled
                        ? modals.open({
                            modalId: 'application-approve',
                            size: 'md',
                            children: <ApplicationApproveModal />,
                            centered: true,
                            withCloseButton: false,
                          })
                        : null
                    }
                  >
                    {isApproveDisabled
                      ? 'Approve Submission (Pending Actions)'
                      : 'Approve Submission'}
                  </Button>
                </HoverCard.Target>

                <HoverCard.Dropdown p="xs">
                  <Stack gap={rem(4)}>
                    {isApproveDisabled && (
                      <Text fw={400} size="xs">
                        There are unresolved flagged items.
                      </Text>
                    )}
                    <Text fw={300} size="xs" c="gray">
                      {isApproveDisabled
                        ? `Check the activity timeline for details and wait for updates
                from the ${settings?.erc_name} Admin.`
                        : `Ensure all documents and technical details have been reviewed before approving.`}
                    </Text>
                  </Stack>
                </HoverCard.Dropdown>
              </HoverCard>
            </>
          )}

        <Group gap="xs">
          {irc?.irc_status === 'active' &&
            checkPermission(['admin', 'secretary_admin']) && (
              <HoverCard
                withArrow
                shadow="lg"
                width={210}
                radius="md"
                disabled={
                  !(
                    irc?.under_renewal &&
                    !!currentRenewal &&
                    currentRenewal?.status === 'draft'
                  )
                }
              >
                <HoverCard.Target>
                  <Button
                    variant="default"
                    size="sm"
                    radius={'lg'}
                    fw={400}
                    fs={'caption_l'}
                    leftSection={<IconEdit size={16} />}
                    disabled={
                      irc?.under_renewal &&
                      !!currentRenewal &&
                      currentRenewal?.status === 'pending'
                    }
                    onClick={() => {
                      if (
                        irc?.under_renewal &&
                        !!currentRenewal &&
                        currentRenewal?.status === 'pending'
                      )
                        return;
                      navigate(
                        `/irc/${irc?.under_renewal ? 'renew' : 'update'}/institutional-profile?id=${irc?.id}`,
                      );
                    }}
                  >
                    Edit
                  </Button>
                </HoverCard.Target>
                <HoverCard.Dropdown p="xs">
                  <Text size="xs" c="dimmed">
                    This will navigate you to {settings?.erc_name} renewal form.
                  </Text>
                </HoverCard.Dropdown>
              </HoverCard>
            )}
          {irc?.irc_status === 'active' && !isDeactivateSchedule && <IRCMenu />}
        </Group>
      </Group>
    </>
  );
};

export default IrcActions;
