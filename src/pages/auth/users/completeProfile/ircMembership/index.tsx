import { TPlatformConfiguration } from '@/validations/platform.validation';
import Translation from '@components/Translation';
import { rem, Stack, Text, Title } from '@mantine/core';
import IrcMembershipCard from './ircMembershipCard';

export default function IrcMembership({
  settings,
}: {
  settings: TPlatformConfiguration;
}) {
  return (
    <>
      <Stack gap={rem(4)} mb={rem(12)}>
        <Title order={5} fw={600}>
          <Translation
            tkey="completeProfile.steps.ircMembership.title"
            options={{
              IRC: settings?.erc_name ?? 'IRC',
            }}
          />
        </Title>
        <Text fz="body_s" c="dimmed">
          <Translation tkey="completeProfile.steps.ircMembership.desc" />
        </Text>
      </Stack>
      <IrcMembershipCard />
    </>
  );
}
