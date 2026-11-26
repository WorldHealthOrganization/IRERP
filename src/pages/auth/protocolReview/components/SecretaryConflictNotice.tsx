import Translation from '@components/Translation';
import { Card, Flex, rem, Stack, Text, useMantineTheme } from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';

export default function SecretaryConflictNotice({
  audience,
}: {
  audience: 'secretary' | 'protocol-admin';
}) {
  const theme = useMantineTheme();
  const isProtocolAdmin = audience === 'protocol-admin';
  const color = isProtocolAdmin ? 'blue' : 'orange';
  const translationKey = isProtocolAdmin
    ? 'protocolReview.tabs.review.tabs.reviewSummary.secretaryConflict.protocolAdmin'
    : 'protocolReview.tabs.review.tabs.reviewSummary.secretaryConflict.secretary';

  return (
    <Card
      bg={`${color}.0`}
      radius="lg"
      p="xs"
      style={{
        border: `1px solid ${theme.colors[color][7]}`,
      }}
      mb={rem(16)}
    >
      <Text mb={rem(8)} fw={500} c={`${color}.10`} size="caption_l">
        <Translation tkey={`${translationKey}.title`} />
      </Text>

      <Flex gap="xs">
        <IconInfoCircle size={16} color="gray" style={{ flexShrink: 0 }} />
        <Stack gap={0} mb="xs">
          <Text fz="caption_m" fs="italic" fw={400} c="dimmed">
            <Translation tkey={`${translationKey}.message`} />
          </Text>
        </Stack>
      </Flex>
    </Card>
  );
}
