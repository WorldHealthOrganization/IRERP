import { Box, Image, rem, Stack, Text } from '@mantine/core';
import image from '../../../../assets/no-physical-visit.png';

const ResearchEngagedStatus = () => {
  return (
    <>
      <Box p={'xl'}>
        <Stack align="center" gap={rem(4)}>
          <Image src={image} alt={''} h={110} w={110} mb={rem(8)} />
          <Text size="body_l" fw={500} ta={'center'}>
            No research profile has been added for this institution
          </Text>
          <Text size="caption_l" fw={400} c={'gray'} ta={'center'}>
            To ensure complete research-related information, please update the
            IRC section and provide the necessary details regarding the
            institution's research activities.
          </Text>
        </Stack>
      </Box>
    </>
  );
};

export default ResearchEngagedStatus;
