import noData from '@/assets/no-data.png';
import { usePlatformSettings } from '@hooks/useAppSettings';
import { Button, Image, Stack, Text } from '@mantine/core';
import { IconRefresh } from '@tabler/icons-react';

interface NoDataProps {
  onResetFilters?: () => void;
}

const NoData = ({ onResetFilters }: NoDataProps) => {
  const { settings } = usePlatformSettings();
  return (
    <Stack align="center" justify="center" py="xl" gap="xs">
      <Image w={{ base: 100, md: 150, lg: 180 }} src={noData} alt="No Data" />

      <Text size="body_l" fw={500} lh="body_l" c="black">
        No matching {settings?.erc_name || 'IRCs'} found
      </Text>
      <Text size="body_s" c="dimmed" lh="body_s">
        Please try different search terms.
      </Text>
      {onResetFilters && (
        <Button
          variant="light"
          color="blue"
          size="xs"
          mt="xs"
          leftSection={<IconRefresh size={14} />}
          onClick={onResetFilters}
        >
          Reset Filters
        </Button>
      )}
    </Stack>
  );
};

export default NoData;
