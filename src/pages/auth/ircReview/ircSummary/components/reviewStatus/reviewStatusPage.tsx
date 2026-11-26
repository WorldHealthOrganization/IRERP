import defaultImg from '@/assets/ircReview/submission-review.png';
import { Card, Image, rem, Stack, Text } from '@mantine/core';
interface reviewStatusProps {
  img?: string;
  title: string;
  desc: string;
  subDesc?: string;
  show?: boolean;
}

export default function ReviewStatusPage({
  img = defaultImg,
  show = true,
  title,
  desc,
  subDesc,
}: reviewStatusProps) {
  if (!show) return;
  return (
    <Card py={rem(50)} radius="lg" shadow="none" bg="transparent">
      <Stack justify="center" align="center" py="lg" gap={rem(8)}>
        {img && <Image src={img} alt={title} h={90} w={90} />}
        <Text fz="body_l" fw={500} ta="center" c="orange.7">
          {title}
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
            {desc}
          </Text>
          {subDesc && (
            <Text ta="center" c="dimmed" fw={400} fz="caption_l" w="25vw">
              {subDesc}
            </Text>
          )}
        </Stack>
      </Stack>
    </Card>
  );
}
