import Translation from '@components/Translation';
import useIrc from '@hooks/useIrc';
import { useUserQuery } from '@hooks/useUserQuery';
import { Button, Menu, rem, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  IconAlertHexagon,
  IconBuildingBank,
  IconCash,
  IconDots,
  IconMail,
  IconShieldCog,
  IconTrash,
  IconUserCog,
  IconUserMinus,
  IconUsersGroup,
  IconWallet,
} from '@tabler/icons-react';
import { useRolePermission } from '@utils/rolePermissions';
import { useParams } from 'react-router-dom';
import { openDecisionLetterTemplateModal } from './DecisionLetterTemplate';
import { openConfigureBankDetailsModal } from './ConfigureBankDetails';
import { openConfigureExpeditedMeetingModal } from './ConfigureExpeditedMeeting';
import { openConfigureReviewerPaymentModal } from './ConfigureReviewerPayment';
import { handleResignModalOpen } from './HandleResignModal';
import deactivateIrcModal from './ManageDeactivateIrc';
import deleteIrcModal from './ManageDeleteIrc';
import rolePermissionModal from './ManageRolePermission';
import handleManageAssistantSecretaryModal from './manageAssistantSecretary';
import { openManageAccountUserModal } from './manageAccountUser';
import { formatIrcName } from '@utils/irc.utils';

export default function IRCMenu() {
  const { id } = useParams();
  const userData = useUserQuery();
  const ircData = useIrc({ ircId: id as ID, options: { enabled: !!id } });
  const { checkPermission } = useRolePermission({ ircId: id });

  const irc = ircData?.data?.data;
  const ircLabel = formatIrcName(irc?.name, irc?.district);
  const userId = userData?.data?.data?.id;

  /* ---------------- helpers ---------------- */
  const currentMember = irc?.irc_member?.find(
    (member) => String(member?.profile?.id) === String(userId),
  );

  const handleResign = () => {
    if (currentMember?.id) {
      handleResignModalOpen(currentMember.id as ID);
    }
  };

  /* ---------------- permissions ---------------- */
  const isSuperAdmin = checkPermission(['super_admin']);
  const isAdmin = checkPermission(['admin']);
  const isSecretaryAdmin = checkPermission(['secretary_admin']);
  const isSecretary = checkPermission(['secretary']);

  const canManageAssistant = isSecretary || isSecretaryAdmin || isAdmin;
  const canManageRole = isAdmin || isSecretaryAdmin;
  const canDeactivate = isAdmin || isSecretaryAdmin || isSuperAdmin;
  const canDelete = isSuperAdmin;
  const canResign = !isSuperAdmin;

  return (
    <Menu position="bottom-end">
      <Menu.Target>
        <Button variant="default" size="sm" radius="lg" fw={400} px="xs">
          <IconDots size={16} />
        </Button>
      </Menu.Target>

      <Menu.Dropdown>
        {/* Manage Assistant Secretary */}
        {canManageAssistant && (
          <Menu.Item
            title="Manage Assistant Secretary"
            leftSection={<IconUserCog size={16} color="gray" stroke={2} />}
            onClick={handleManageAssistantSecretaryModal}
          >
            <Text fz="caption_l">Manage Assistant Secretary</Text>
          </Menu.Item>
        )}

        {/* Manage Account User */}
        {canManageAssistant && (
          <Menu.Item
            title="Manage Account User"
            leftSection={<IconWallet size={16} color="gray" stroke={2} />}
            onClick={openManageAccountUserModal}
          >
            <Text fz="caption_l">Manage Account User</Text>
          </Menu.Item>
        )}

        {/* Manage Role Permission */}
        {canManageRole && (
          <Menu.Item
            title="Manage Role Permission"
            leftSection={<IconShieldCog size={16} color="gray" stroke={2} />}
            onClick={() => modals.open(rolePermissionModal)}
          >
            <Text fz="caption_l">Manage Role Permission</Text>
          </Menu.Item>
        )}

        {/* Configure Decision Letter */}
        {canManageRole && (
          <Menu.Item
            title="Configure Decision Letter"
            leftSection={<IconMail size={16} color="gray" stroke={2} />}
            onClick={openDecisionLetterTemplateModal}
          >
            <Text fz="caption_l">Configure Decision Letter</Text>
          </Menu.Item>
        )}

        {/* Configure Bank Details */}
        {canManageRole && (
          <Menu.Item
            title="Configure Bank Details"
            leftSection={<IconBuildingBank size={16} color="gray" stroke={2} />}
            onClick={openConfigureBankDetailsModal}
          >
            <Text fz="caption_l">Configure Bank Details</Text>
          </Menu.Item>
        )}

        {/* Configure Reviewer Payment */}
        {canManageRole && (
          <Menu.Item
            title="Configure Reviewer Payment"
            leftSection={<IconCash size={16} color="gray" stroke={2} />}
            onClick={openConfigureReviewerPaymentModal}
          >
            <Text fz="caption_l">Configure Reviewer Payment</Text>
          </Menu.Item>
        )}

        {/* Configure Expedited Review Meetings */}
        {canManageRole && (
          <Menu.Item
            title="Expedited Review Meetings"
            leftSection={<IconUsersGroup size={16} color="gray" stroke={2} />}
            onClick={openConfigureExpeditedMeetingModal}
          >
            <Text fz="caption_l">Expedited Review Meetings</Text>
          </Menu.Item>
        )}

        {/* Resign */}
        {canResign && (
          <Menu.Item
            leftSection={<IconUserMinus size={16} color="gray" stroke={2} />}
            title={ircLabel}
            onClick={handleResign}
          >
            <Text truncate fz="caption_l" maw={rem(300)}>
              <Translation tkey="ircMenu.resign" options={{ IRC: ircLabel }} />
            </Text>
          </Menu.Item>
        )}

        {/* Deactivate IRC */}
        {canDeactivate && (
          <Menu.Item
            leftSection={<IconAlertHexagon size={16} color="gray" stroke={2} />}
            title={ircLabel}
            disabled={irc?.irc_status === 'inactive'}
            onClick={() => modals.open(deactivateIrcModal(`${id}/deactivate`))}
          >
            <Text truncate fz="caption_l" maw={rem(300)}>
              <Translation
                tkey="ircMenu.deactivateIrc"
                options={{ IRC: ircLabel }}
              />
            </Text>
          </Menu.Item>
        )}

        {/* Delete IRC */}
        {canDelete && (
          <Menu.Item
            leftSection={<IconTrash size={16} color="gray" stroke={2} />}
            title={ircLabel}
            onClick={() => modals.open(deleteIrcModal(`${id}/delete`))}
          >
            <Text truncate fz="caption_l" maw={rem(300)}>
              <Translation
                tkey="ircMenu.deleteIrc"
                options={{ IRC: ircLabel }}
              />
            </Text>
          </Menu.Item>
        )}
      </Menu.Dropdown>
    </Menu>
  );
}
