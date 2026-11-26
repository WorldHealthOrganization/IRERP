import { ROUTEMAP } from '@/route-names';
import { IResponseError } from '@/interface/api.interface';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Menu,
  Text,
  Tooltip,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import {
  IconDotsVertical,
  IconEye,
  IconFileText,
  IconPencil,
  IconTrash,
  IconX,
} from '@tabler/icons-react';
import { createRoutePath } from '@utils/route.utils';
import toastError from '@utils/toastError';
import { FC } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MeetingDetailsResponse } from '@pages/auth/meetings/meeting.interface';

export type TProtocolType = 'meeting' | 'monitoring';
export type TProtocolStatus = MeetingDetailsResponse['status'];

interface IProtocolActionsMenuProps {
  id: string;
  protocolType: TProtocolType;
  status: TProtocolStatus;
  canManage?: boolean;
  referenceName?: string;
}

const MENU_WIDTH = 250;

const PROTOCOL_LABELS: Record<
  TProtocolType,
  {
    singular: string;
    view: string;
    edit: string;
    cancel: string;
    cancelSuccess: string;
    keepLabel: string;
  }
> = {
  meeting: {
    singular: 'Meeting',
    view: 'View Meeting Details',
    edit: 'Reschedule / Edit Meeting',
    cancel: 'Cancel Meeting',
    cancelSuccess: 'Meeting has been cancelled successfully.',
    keepLabel: 'Go back',
  },
  monitoring: {
    singular: 'Monitoring Visit',
    view: 'View Visit Details',
    edit: 'Reschedule / Edit Visit',
    cancel: 'Cancel Visit',
    cancelSuccess: 'Monitoring visit has been cancelled successfully.',
    keepLabel: 'Go back',
  },
};

const ROUTES: Record<
  TProtocolType,
  { view: string; edit: string; idKey: 'meetingId' | 'monitoringId' }
> = {
  meeting: {
    view: ROUTEMAP.AUTH_MEETING_VIEW,
    edit: ROUTEMAP.AUTH_MEETING_SCHEDULE_EDIT,
    idKey: 'meetingId',
  },
  monitoring: {
    view: ROUTEMAP.AUTH_MONITORING_VIEW,
    edit: ROUTEMAP.AUTH_MONITORING_SCHEDULE_EDIT,
    idKey: 'monitoringId',
  },
};

export const getProtocolViewPath = (
  protocolType: TProtocolType,
  ircId: string | number | undefined,
  id: string | number,
) => {
  const routes = ROUTES[protocolType];
  return createRoutePath(
    { id: String(ircId), [routes.idKey]: String(id) },
    routes.view,
  );
};

export const canManageProtocol = (status: TProtocolStatus, canManage = true) =>
  canManage && (status === 'scheduled' || status === 'draft');

const ProtocolActionsMenu: FC<IProtocolActionsMenuProps> = ({
  id,
  protocolType,
  status,
  canManage = true,
  referenceName,
}) => {
  const { ircId } = useParams<{ ircId: string }>();
  const navigate = useNavigate();
  const theme = useMantineTheme();

  const labels = PROTOCOL_LABELS[protocolType];
  const routes = ROUTES[protocolType];
  const showManageActions = canManageProtocol(status, canManage);

  const pathParams = { id: String(ircId), [routes.idKey]: String(id) };
  const viewPath = createRoutePath(pathParams, routes.view);
  const editPath = createRoutePath(pathParams, routes.edit);
  // Board meetings are saved as drafts first; the agenda page schedules them
  const isDraft = status === 'draft';
  const agendaPath = createRoutePath(
    { id: String(ircId), meetingId: String(id) },
    ROUTEMAP.AUTH_MEETING_AGENDA,
  );
  const cancelMutation = useFetch<'post', MeetingDetailsResponse>(
    `protocols/meetings/${id}/cancel/`,
    'post',
    {
      onSuccess: () => {
        notifications.show({
          title: 'Success!',
          message: isDraft ? 'Draft meeting discarded.' : labels.cancelSuccess,
          color: 'green',
        });
        queryClient.refetchQueries({
          queryKey: ['protocols/meetings/'],
          type: 'all',
        });
        queryClient.refetchQueries({
          queryKey: ['dwarf-protocol-object'],
          type: 'all',
        });
      },
      onError: (error) => {
        if (error?.error) {
          toastError(error.error as IResponseError);
        }
      },
    },
  );

  const openCancelConfirmModal = () =>
    modals.openConfirmModal({
      title: (
        <Text size="body_m" fw={500}>
          {isDraft
            ? 'Discard this draft meeting?'
            : `Cancel this ${labels.singular.toLowerCase()}?`}
        </Text>
      ),
      centered: true,
      children: (
        <Text fz="caption_l" c="gray.7">
          {isDraft
            ? 'Nobody was invited yet, so nobody is notified. Its protocols go back to the list for the next meeting.'
            : `${
                referenceName
                  ? `"${referenceName}" will be cancelled`
                  : `This ${labels.singular.toLowerCase()} will be cancelled`
              } and can no longer be attended. All invited members and guests${
                protocolType === 'meeting'
                  ? ', and the study teams of the listed protocols,'
                  : ''
              } will be informed.`}
        </Text>
      ),
      labels: {
        confirm: isDraft
          ? 'Yes, discard draft'
          : `Yes, cancel ${labels.singular.toLowerCase()}`,
        cancel: labels.keepLabel,
      },
      confirmProps: { color: 'red', size: 'sm' },
      cancelProps: { size: 'sm' },
      onConfirm: () => cancelMutation.mutate({}),
    });

  return (
    <Menu width={MENU_WIDTH} shadow="md" position="bottom-end" offset={4}>
      <Menu.Target>
        <Tooltip label="Actions" withArrow>
          <ActionIcon
            data-testid="protocol-actions"
            aria-label={`Actions for ${labels.singular.toLowerCase()}`}
            variant="default"
            radius="md"
            style={{ borderColor: theme.colors.gray[5] }}
          >
            <IconDotsVertical size={16} />
          </ActionIcon>
        </Tooltip>
      </Menu.Target>

      <Menu.Dropdown>
        <Menu.Item
          fz="caption_l"
          leftSection={<IconEye size={16} />}
          data-testid="protocol-view-details"
          onClick={() => navigate(viewPath)}
        >
          {labels.view}
        </Menu.Item>

        {showManageActions && <Menu.Divider />}

        {showManageActions && protocolType === 'meeting' && (
          <Menu.Item
            fz="caption_l"
            leftSection={<IconFileText size={16} />}
            data-testid="protocol-agenda"
            onClick={() => navigate(agendaPath)}
          >
            {isDraft ? 'Continue: Draft Agenda' : 'Agenda'}
          </Menu.Item>
        )}

        {showManageActions && (
          <Menu.Item
            fz="caption_l"
            leftSection={<IconPencil size={16} />}
            data-testid="protocol-edit"
            onClick={() => navigate(editPath)}
          >
            {isDraft ? 'Edit Meeting Details' : labels.edit}
          </Menu.Item>
        )}

        {showManageActions && (
          <Menu.Item
            fz="caption_l"
            c="red.7"
            leftSection={
              isDraft ? (
                <IconTrash size={16} color={theme.colors.red[7]} />
              ) : (
                <IconX size={16} color={theme.colors.red[7]} />
              )
            }
            data-testid="protocol-cancel"
            onClick={openCancelConfirmModal}
          >
            {isDraft ? 'Discard Draft' : labels.cancel}
          </Menu.Item>
        )}
      </Menu.Dropdown>
    </Menu>
  );
};

export default ProtocolActionsMenu;
