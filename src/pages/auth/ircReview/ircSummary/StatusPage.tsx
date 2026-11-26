import awaiting from '@/assets/ircReview/awaiting-admin-response.png';
import deactivated from '@/assets/ircReview/deactivated.png';
import globalSummary from '@/assets/ircReview/global-summary.png';
import pendingApproval from '@/assets/ircReview/pending-approval.png';
import physicalVisit from '@/assets/ircReview/physical-visit.png';
import { IListReponse, IResponse } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import { TIrcReject } from '@/validations/ircDecline.validation';
import { TPhysicalVisit } from '@/validations/physicalVisit.validation';
import ProtectedImage from '@components/ProtectedImage';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import { useUserQuery } from '@hooks/useUserQuery';
import {
  Avatar,
  Button,
  Card,
  Group,
  Image,
  Paper,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconCalendar, IconRosetteDiscountCheck } from '@tabler/icons-react';
import { useRolePermission } from '@utils/rolePermissions';
import dayjs from 'dayjs';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import CancelPhysicalVisit from '../physicalVisit/cancelPhysicalVisitModal';
import CompletePhysicalVisit from '../physicalVisit/competePhysicalVisitModal';

interface TActionType {
  type:
    | 'superadmin_pending_approval'
    | 'awaiting_irc_admin_response'
    | 'submission_review_pending_approval'
    | 'marked_for_physical_visit'
    | 'everything_seems_in_order'
    | 'irc_application_rejected'
    | 'irc_application_inactive';
}
const StatusPage = ({ type }: TActionType) => {
  const userData = useUserQuery();
  const theme = useMantineTheme();
  const { id } = useParams();
  const { checkPermission } = useRolePermission({ ircId: id });
  const { t } = useTranslation();

  const ircInfo = useFetch<'get', IResponse<IRC>>(`/irc/${id}/`, 'get', {
    enabled: checkPermission(['admin', 'secretary_admin'])
      ? !!userData?.data?.data?.my_irc?.id
      : !!id,
  });

  const ircRejectDetails = useFetch<'get', IListReponse<TIrcReject>>(
    `/irc/reject/?irc=${id}`,
    'get',
    {
      enabled: checkPermission(['admin', 'secretary_admin'])
        ? userData?.data?.data?.my_irc?.irc_status === 'rejected'
        : ircInfo?.data?.data?.irc_status === 'rejected',
    },
  );

  const ircPhysicalVisit = useFetch<'get', IListReponse<TPhysicalVisit>>(
    `/physical-visits/`,
    'get',
    {
      enabled:
        (checkPermission(['admin', 'secretary_admin'])
          ? !!userData?.data?.data?.my_irc?.id
          : !!id) && ircInfo?.data?.data?.marked_for_physical_visit,
    },
    `irc=${id}&status=pending`,
  );
  const settings = usePlatformSettings();
  // { image: string; title: string; desc: string; subDesc: string }

  const { image, title, desc, subDesc } = useMemo(() => {
    switch (type) {
      case 'superadmin_pending_approval':
        return {
          image: awaiting,
          title: `Pending Approval`,
          desc: `There are no unresolved flagged items.`,
          subDesc: ``,
        };
      case 'awaiting_irc_admin_response':
        return {
          image: awaiting,
          title: settings.settings?.erc_name
            ? t('awaitingIrcResponse.title', {
                IRC: settings.settings?.erc_name,
              })
            : t('awaitingIrcResponse.title', { IRC: 'IRC' }),
          desc: settings.settings?.erc_name
            ? t('awaitingIrcResponse.description', {
                IRC: settings.settings?.erc_name,
              })
            : t('awaitingIrcResponse.description', { IRC: 'IRC' }),
          subDesc: settings.settings?.erc_name
            ? t('awaitingIrcResponse.subDesc', {
                IRC: settings.settings?.erc_name,
              })
            : t('awaitingIrcResponse.subDesc', { IRC: 'IRC' }),
        };
      case 'submission_review_pending_approval':
        return {
          image: pendingApproval,
          title: `Submission Review Pending Approval`,
          desc: `There are no unresolved flagged items.`,
          subDesc: `Before approving, ensure that all supporting documents and attachments have been thoroughly reviewed using the tabs above`,
        };
      case 'marked_for_physical_visit':
        return {
          image: physicalVisit,
          title: 'Physical Visit Scheduled',
          desc: settings.settings?.erc_name
            ? t('markPhysicalVisit.description', {
                IRC: settings.settings?.erc_name,
              })
            : t('markPhysicalVisit.description', { IRC: 'IRC' }),
          subDesc: `If the visit is no longer required, you can cancel it.
          Once the visit is completed, mark it as done and upload any relevant documents.`,
        };
      case 'everything_seems_in_order':
        return {
          image: globalSummary,
          title: 'Everything seems in order!',
          desc: 'You currently don’t have any follow-up tasks assigned by the Super Admin. Check back later or review the application details for any updates.',
          subDesc: '',
        };
      case 'irc_application_rejected':
        return {
          image: deactivated,
          title: 'Submission Rejected',
          desc: settings.settings?.erc_name
            ? t('ircApplicationRejected.description', {
                IRC: settings.settings?.erc_name,
              })
            : t('ircApplicationRejected.description', { IRC: 'IRC' }),
          subDesc: '',
        };
      case 'irc_application_inactive':
        return {
          image: deactivated,
          title: settings.settings?.erc_name
            ? t('ircApplicationInactive.title', {
                IRC: settings.settings?.erc_name,
              })
            : t('ircApplicationInactive.title', { IRC: 'IRC' }),
          desc: settings.settings?.erc_name
            ? t('ircApplicationInactive.description', {
                IRC: settings.settings?.erc_name,
              })
            : t('ircApplicationInactive.description', { IRC: 'IRC' }),
          subDesc: settings.settings?.erc_name
            ? t('ircApplicationInactive.subDesc', {
                IRC: settings.settings?.erc_name,
              })
            : t('ircApplicationInactive.subDesc', { IRC: 'IRC' }),
        };
      default:
        return {
          image: '',
          title: '',
          desc: '',
          subDesc: '',
        };
    }

    // actionConfig[type.type] || actionConfig.everything_seems_in_order;
  }, [type, t]);

  const isPhysicalVisitRequired =
    ircInfo?.data?.data?.irc_status === 'pending_approval' &&
    ircInfo?.data?.data?.marked_for_physical_visit;
  const isIrcRejected: boolean =
    ircInfo?.data?.data?.irc_status === 'rejected' ||
    ircInfo?.data?.data?.irc_status === 'inactive';
  return (
    <>
      <Card
        withBorder={isPhysicalVisitRequired || isIrcRejected ? true : false}
        py={rem(50)}
        radius={'lg'}
        shadow={isPhysicalVisitRequired || isIrcRejected ? 'xs' : 'none'}
        bg={
          isPhysicalVisitRequired
            ? '#F7F1FD'
            : isIrcRejected
              ? theme.colors.red[0]
              : 'transparent'
        }
        style={{
          border: `${
            isPhysicalVisitRequired
              ? 'purple'
              : isIrcRejected
                ? theme.colors.red[7]
                : 'transparent'
          } solid 1px`,
        }}
      >
        <Stack justify="center" align="center" py="lg" gap={rem(8)}>
          {image && <Image src={image} alt={title} h={90} w={90} />}
          <Text
            size="body_l"
            fw={500}
            ta="center"
            c={type === 'awaiting_irc_admin_response' ? 'orange.7' : 'black'}
          >
            {title}
          </Text>
          <Stack gap={rem(2)} justify="center" align="center">
            <Text
              ta="center"
              c={'gray'}
              fw={400}
              size="body_s"
              w="30vw"
              mb={rem(8)}
            >
              {desc}
            </Text>
            <Text ta="center" c="dimmed" fw={400} size="caption_l" w="25vw">
              {subDesc}
            </Text>
          </Stack>
          {(isPhysicalVisitRequired || isIrcRejected) && (
            <>
              {isPhysicalVisitRequired &&
                Array.isArray(ircPhysicalVisit?.data?.data?.results) &&
                ircPhysicalVisit?.data?.data?.results.length > 0 && (
                  <Group my={rem(8)}>
                    {checkPermission(['super_admin']) && (
                      <Group gap={'xs'}>
                        <Avatar
                          size={24}
                          name={
                            ircPhysicalVisit?.data?.data?.results[0]
                              ?.created_by_name
                          }
                          radius="xl"
                          src={
                            ircPhysicalVisit?.data?.data?.results[0]
                              ?.profile_image || ''
                          }
                        />
                        <Text fw={400} size="caption_m" c={'gray'}>
                          {
                            ircPhysicalVisit?.data?.data?.results[0]
                              ?.created_by_name
                          }
                        </Text>
                      </Group>
                    )}
                    <Group gap={rem(3)}>
                      <IconCalendar size={16} color="gray" />
                      <Text size="caption_m" fw={500} c={'dimmed'}>
                        Scheduled for:{' '}
                        {dayjs(
                          ircPhysicalVisit?.data?.data?.results[0]
                            ?.scheduled_date,
                        ).format('YYYY/MM/DD')}
                      </Text>
                    </Group>
                  </Group>
                )}
              {isIrcRejected &&
                Array.isArray(ircRejectDetails?.data?.data?.results) &&
                ircRejectDetails?.data?.data?.results.length > 0 && (
                  <Group my={rem(8)}>
                    <Group gap={'xs'}>
                      <ProtectedImage
                        type="avatar"
                        size={24}
                        name={
                          ircRejectDetails?.data?.data?.results?.[0]
                            ?.rejected_by_name
                        }
                        radius="xl"
                        src={
                          ircRejectDetails?.data?.data?.results?.[0]
                            ?.profile_image || ''
                        }
                      />
                      <Text fw={400} size="caption_m" c={'gray'}>
                        {
                          ircRejectDetails?.data?.data?.results?.[0]
                            ?.rejected_by_name
                        }
                      </Text>
                    </Group>
                    <Group gap={rem(3)}>
                      <IconCalendar size={16} color="gray" />
                      <Text size="caption_m" fw={500} c={'dimmed'}>
                        Rejected On:{' '}
                        {dayjs(
                          ircRejectDetails?.data?.data?.results?.[0]
                            ?.created_at,
                        ).format('YYYY/MM/DD')}
                      </Text>
                    </Group>
                  </Group>
                )}
              {(ircPhysicalVisit?.data?.data?.results[0]?.description ||
                ircRejectDetails?.data?.data?.results?.[0]?.remarks) && (
                <Paper
                  shadow="none"
                  radius={'lg'}
                  p={'sm'}
                  bg={'white'}
                  mb={rem(8)}
                  w={450}
                >
                  <Text size="sm" fw={400}>
                    Notes :
                  </Text>
                  <Text c={'dimmed'} size="sm" fw={400}>
                    "
                    {ircPhysicalVisit?.data?.data?.results[0]?.description ||
                      ircRejectDetails?.data?.data?.results?.[0]?.remarks ||
                      `"Admin's note (if any)"`}
                    "
                  </Text>
                </Paper>
              )}

              {checkPermission(['super_admin']) && isPhysicalVisitRequired && (
                <Group>
                  <Button
                    variant="light"
                    onClick={() =>
                      modals.open({
                        modalId: 'cancel-visit',
                        size: 'md',
                        children: <CancelPhysicalVisit ircAction="cancelled" />,
                        centered: true,
                        padding: 0,
                        withCloseButton: false,
                      })
                    }
                    bg={'purple.1'}
                    fz="body_s"
                    fw={500}
                    size="md"
                  >
                    Cancel physical visit
                  </Button>
                  <Button
                    size="md"
                    variant="default"
                    fz="body_s"
                    fw={500}
                    leftSection={
                      <IconRosetteDiscountCheck size={22} color="gray" />
                    }
                    onClick={() =>
                      modals.open({
                        modalId: 'complete-visit',
                        size: 'md',
                        children: (
                          <CompletePhysicalVisit ircAction="completed" />
                        ),
                        centered: true,
                        padding: 0,
                        withCloseButton: false,
                      })
                    }
                  >
                    Mark as done
                  </Button>
                </Group>
              )}
            </>
          )}
        </Stack>
      </Card>
    </>
  );
};
export default StatusPage;
