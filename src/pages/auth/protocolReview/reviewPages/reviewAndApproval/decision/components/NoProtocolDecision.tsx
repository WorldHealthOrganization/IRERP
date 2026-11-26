import noProtocolDecisionImg from '@/assets/ircReview/submission-review.png';
import Translation from '@components/Translation';
import { Card, Image, rem, Stack, Text } from '@mantine/core';

export function NoProtocolDecision() {
  return (
    <>
      <Card py={rem(50)} radius="lg" shadow="none" bg="transparent">
        <Stack justify="center" align="center" py="lg" gap={rem(8)}>
          <Image
            src={noProtocolDecisionImg}
            alt="No Protocol Decision"
            h={90}
            w={90}
          />
          <Text fz="body_l" fw={500} ta="center" c="orange.7">
            <Translation tkey="protocolReview.tabs.review.tabs.decision.noDecision.title" />
          </Text>
          <Stack gap={rem(2)} justify="center" align="center">
            <Text
              ta="center"
              c={'gray'}
              fw={400}
              fz="body_s"
              w="30vw"
              mb={rem(8)}
            >
              <Translation tkey="protocolReview.tabs.review.tabs.decision.noDecision.desc" />
            </Text>
          </Stack>
        </Stack>
      </Card>
    </>
  );
}
