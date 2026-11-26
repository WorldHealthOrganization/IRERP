import NoDataImage from '@/assets/no-data.png';
import { Image, Text } from '@mantine/core';
import React, { ReactNode } from 'react';

interface NoDataProps {
  image?: string | ReactNode[];
  notFoundMessage?: string | ReactNode;
  searchOption?: string | ReactNode;
  subDesc?: string | ReactNode;
}

const NoData = ({
  image,
  notFoundMessage,
  subDesc,
  searchOption,
}: NoDataProps) => {
  return (
    <>
      {image ? (
        <Image w={{ base: 100, md: 150, lg: 200 }} src={image} alt="No Data" />
      ) : (
        <Image
          w={{ base: 100, md: 150, lg: 200 }}
          src={NoDataImage}
          alt="No Data"
        />
      )}

      <Text size="body_l" fw={500} lh="body_l" c="black">
        {notFoundMessage}
      </Text>

      {subDesc && React.isValidElement(subDesc) ? (
        subDesc
      ) : (
        <Text size="body_s" c="dimmed" lh="body_s">
          {subDesc ?? 'Please try different search terms.'}
        </Text>
      )}
      <Text size="caption_l" c="dimmed" fw={500} lh="caption_l">
        {searchOption}
      </Text>
    </>
  );
};

export default NoData;
