import AuthHeader from '@/layouts/auth/Header';
import { ALL_IRCS_ROUTE } from '@/route-names';
import { usePlatformSettings } from '@hooks/useAppSettings';
import { Button, Group, Text } from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const IrcReviewHeader = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { settings } = usePlatformSettings();
  const [allIrcsFilter, setAllIrcsFilter] = useState<string>('');

  let filters: string = '';
  if (
    !!location?.state?.allIrcFilters &&
    Object.entries(location?.state?.allIrcFilters).length > 0
  )
    Object.entries(location?.state?.allIrcFilters).map(
      ([key, value], index) => {
        return (filters +=
          index === 0 ? `?${key}=${value}` : `&${key}=${value}`);
      },
    );

  useEffect(() => {
    setAllIrcsFilter(filters);
  }, []);

  return (
    <AuthHeader
      leftSection={
        <Button
          leftSection={<IconArrowLeft size={16} />}
          variant="outline"
          type="button"
          onClick={() => navigate(ALL_IRCS_ROUTE + allIrcsFilter)}
          fw={500}
        >
          Back
        </Button>
      }
      midSection={
        <Group justify="center">
          <Text size="lg" fw={500}>
            Review {settings?.erc_name} Application
          </Text>
        </Group>
      }
    />
  );
};

export default IrcReviewHeader;
