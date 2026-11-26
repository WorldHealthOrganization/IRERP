import { IRCExpiringTenure } from '@/interface/irc.interface';
import Translation from '@components/Translation';
import { Button, Flex, rem, Stack, Text, ThemeIcon } from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconAlertTriangle, IconChevronRight } from '@tabler/icons-react';
import { formatDate } from '@utils/date.utils';
import { getNormalizedIRCRole } from '@utils/irc.utils';
import ManageTenureModal from './manageTenureModal';

export default function TenureExpiryAlertBox({
  tenure,
}: {
  tenure: IRCExpiringTenure;
}) {
  const role = getNormalizedIRCRole(tenure.role);
  const endDate = formatDate(tenure.appointment_date_end);
  const ircName = tenure.irc_name || 'IRC';

  return (
    <Stack
      gap="xs"
      bg="red.1"
      p={rem(8)}
      data-testid="dashboard-tenure-expired-alert"
      style={(theme) => ({
        border: '1px solid transparent',
        borderColor: theme.colors.red[8],
        borderRadius: theme.radius.md,
      })}
    >
      <Text fz="caption_l" fw={500} c="red.8">
        <Translation tkey="activeSummaryContent.tenureExpiredTitle" />
      </Text>
      <Flex align="flex-start">
        <ThemeIcon variant="subtle" mr={rem(16)} c="red.8">
          <IconAlertTriangle size={rem(24)} />
        </ThemeIcon>
        <Text fz="body_s" c="dimmed">
          <Translation
            tkey="activeSummaryContent.tenureExpiredManageDescription"
            options={{
              role,
              endDate,
              IRC: ircName,
              remaining: tenure?.duration_remaining ?? '',
            }}
          />
        </Text>
      </Flex>
      <Button
        variant="light"
        size="compact-md"
        fz="caption_l"
        data-testid="dashboard-manage-tenure-cta"
        rightSection={<IconChevronRight size={16} />}
        style={{ alignSelf: 'flex-start' }}
        onClick={() =>
          modals.open({
            modalId: 'manageTenureModal',
            centered: true,
            size: 'lg',
            withCloseButton: false,
            children: <ManageTenureModal tenure={tenure} />,
          })
        }
      >
        <Translation tkey="activeSummaryContent.manageTenureCta" />
      </Button>
    </Stack>
  );
}
