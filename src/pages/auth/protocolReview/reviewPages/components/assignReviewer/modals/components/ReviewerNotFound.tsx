import noData from '@/assets/no-data.png';
import { Image, Text } from '@mantine/core';

const ReviewerNotFound = () => {
  return (
    <>
      <Image w={{ base: 100, md: 150, lg: 200 }} src={noData} alt="No Data" />

      <Text size="body_l" fw={500} lh="body_l" c="black">
        No matching Reviewer found
      </Text>
      <Text size="body_s" c="dimmed" lh="body_s">
        Please try different search terms.
      </Text>
    </>
  );
};

export default ReviewerNotFound;
