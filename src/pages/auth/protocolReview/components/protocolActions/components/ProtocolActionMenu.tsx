import { PROTOCOL_STATUS, ROLES } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useTranslation from '@hooks/useTranslation';
import { ActionIcon, Menu } from '@mantine/core';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import {
  IconBan,
  IconDots,
  IconLogout,
  IconShieldCancel,
} from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import { handleOpenProtocolActionModal } from './ProtocolActionModal';

export default function ProtocolActionMenu() {
  const { id } = useParams<ProtocolReviewParams>();
  const { t } = useTranslation();
  const {
    currentRole,
    isPureSecretaryRole,
    protocol: protocolData,
  } = useProtocolReviewUtils({
    protocolId: id as string,
  });
  const canSuspenseAndTerminate =
    isPureSecretaryRole &&
    protocolData?.summary?.status === PROTOCOL_STATUS.APPROVED;

  const canWithdraw =
    currentRole === ROLES.SUBMITTER &&
    [
      PROTOCOL_STATUS.INITIAL_SCREENING,
      PROTOCOL_STATUS.UNDER_REVIEW,
      PROTOCOL_STATUS.APPROVED,
    ].includes(protocolData?.summary?.status as PROTOCOL_STATUS);

  if (!canSuspenseAndTerminate && !canWithdraw) {
    return;
  }

  return (
    <Menu width={220} position="bottom-end" offset={3} withArrow>
      <Menu.Target>
        <ActionIcon variant="default" radius="lg" size="lg">
          <IconDots size={16} />
        </ActionIcon>
      </Menu.Target>

      <Menu.Dropdown>
        {canWithdraw && (
          <Menu.Item
            onClick={() =>
              handleOpenProtocolActionModal({
                type: 'withdrawn',
                title: t('protocolReview.topbar.actions.withdraw.title'),
                desc: t('protocolReview.topbar.actions.withdraw.desc'),
              })
            }
            leftSection={<IconLogout size={16} />}
            fz="caption_l"
            fw={500}
          >
            {t('protocolReview.topbar.actions.withdraw.label')}
          </Menu.Item>
        )}
        {canSuspenseAndTerminate && (
          <>
            <Menu.Item
              onClick={() =>
                handleOpenProtocolActionModal({
                  type: 'suspended',
                  title: t('protocolReview.topbar.actions.suspend.title'),
                  desc: t('protocolReview.topbar.actions.suspend.desc'),
                })
              }
              leftSection={<IconShieldCancel size={16} />}
              fz="caption_l"
              fw={500}
            >
              {t('protocolReview.topbar.actions.suspend.label')}
            </Menu.Item>
            <Menu.Item
              onClick={() =>
                handleOpenProtocolActionModal({
                  type: 'terminated',
                  title: t('protocolReview.topbar.actions.terminate.title'),
                  desc: t('protocolReview.topbar.actions.terminate.desc'),
                })
              }
              leftSection={<IconBan size={16} />}
              fz="caption_l"
              fw={500}
            >
              {t('protocolReview.topbar.actions.terminate.label')}
            </Menu.Item>
          </>
        )}
      </Menu.Dropdown>
    </Menu>
  );
}
