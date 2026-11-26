import { IRCExpiringTenure } from '@/interface/irc.interface';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import { Button, Flex, rem, Stack, Text, ThemeIcon } from '@mantine/core';
import {
  IconAlertTriangle,
  IconChevronRight,
  IconClockHour3,
} from '@tabler/icons-react';
import { getNormalizedIRCRole } from '@utils/irc.utils';
import { useRolePermission } from '@utils/rolePermissions';
import dayjs from 'dayjs';
import { Link, useParams } from 'react-router-dom';

export default function TenureExpiryNotice({
  tenure,
}: {
  tenure?: IRCExpiringTenure | null;
}) {
  const settings = usePlatformSettings();
  const { id } = useParams();
  const { isSuperAdmin } = useRolePermission({ ircId: id });
  if (!tenure) return null;

  const isExpired =
    !!tenure?.appointment_date_end &&
    dayjs(tenure.appointment_date_end).isBefore(dayjs(), 'day');

  const isSelfManaged = ['admin', 'secretary_admin'].includes(tenure.role);
  const canSelfManage = isSelfManaged || isSuperAdmin;

  const ircName = settings.settings?.erc_name
    ? settings.settings?.erc_name
    : 'IRC';
  const role = getNormalizedIRCRole(tenure.role);
  const endDate = dayjs(tenure.appointment_date_end).format('DD/MM/YYYY');

  const descriptionKey = isExpired
    ? canSelfManage
      ? 'activeSummaryContent.tenureExpiredSelfManagedDescription'
      : 'activeSummaryContent.tenureExpiredAdminManagedDescription'
    : canSelfManage
      ? 'activeSummaryContent.tenureExpiringSelfManagedDescription'
      : 'activeSummaryContent.tenureExpiringAdminManagedDescription';

  return (
    <Stack
      gap="xs"
      bg={isExpired ? 'red.1' : 'orange.1'}
      p={rem(8)}
      data-testid={
        isExpired ? 'tenure-expired-notice' : 'tenure-expiring-notice'
      }
      style={(theme) => ({
        border: '1px solid transparent',
        borderColor: isExpired ? theme.colors.red[8] : theme.colors.orange[8],
        borderRadius: theme.radius.md,
      })}
    >
      <Text fz="caption_l" fw={500} c={isExpired ? 'red.8' : 'orange.8'}>
        <Translation
          tkey={
            isExpired
              ? 'activeSummaryContent.tenureExpiredTitle'
              : 'activeSummaryContent.tenureExpiringTitle'
          }
        />
      </Text>
      <Flex align="flex-start">
        <ThemeIcon
          variant="subtle"
          mr={rem(16)}
          c={isExpired ? 'red.8' : 'orange.9'}
        >
          {isExpired ? (
            <IconAlertTriangle size={rem(24)} />
          ) : (
            <IconClockHour3 size={rem(24)} />
          )}
        </ThemeIcon>
        <Text fz="body_s" c="dimmed">
          <Translation
            tkey={descriptionKey}
            options={{
              role,
              endDate,
              IRC: ircName,
              remaining: tenure?.duration_remaining ?? '',
            }}
          />
        </Text>
      </Flex>
      {canSelfManage && !isExpired ? (
        <Button
          component={Link}
          to={`/irc/update/irc-membership`}
          variant="light"
          size="compact-md"
          data-testid="manage-tenure-cta"
          rightSection={<IconChevronRight size={16} />}
          style={{ alignSelf: 'flex-start' }}
          fz="caption_l"
        >
          <Translation tkey="activeSummaryContent.tenureManageMembershipCta" />
        </Button>
      ) : null}
    </Stack>
  );
}
