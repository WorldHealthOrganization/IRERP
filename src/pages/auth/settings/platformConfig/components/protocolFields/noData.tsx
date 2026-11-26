import notFound from '@/assets/no-data.svg';

import { Image, Text } from '@mantine/core';

const NoData = () => {
  return (
    <>
      <Image
        w={{ base: 100, md: 150, lg: 200 }}
        src={notFound}
        alt="No Data"
        mb="lg"
      />
      <Text size="body_l" fw={500} lh="body_l" c="black">
        No records found!
      </Text>
    </>
  );
};

export default NoData;
