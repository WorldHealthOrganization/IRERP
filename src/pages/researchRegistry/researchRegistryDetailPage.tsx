import { IResponse } from '@/interface/api.interface';
import { IResearchRegistry } from '@/interface/protocol.interface';
import useFetch from '@hooks/useFetch';
import {
  Box,
  Button,
  Grid,
  Paper,
  rem,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { IconArrowLeft, IconInfoCircle } from '@tabler/icons-react';
import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DetailPageSkeleton from './components/detailComponents/DetailPageSkeleton';
import { ResearchRegistryHeader } from './components/detailComponents/research-registry-header';
import { ResearchRegistrySections } from './components/detailComponents/research-registry-sections';
import { ResearchRegistrySidebar } from './components/detailComponents/research-registry-sidebar';

const FILTER_STORAGE_KEY = 'research-registry-filters';

export default function ResearchRegistryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data, isLoading } = useFetch<'get', IResponse<IResearchRegistry>>(
    `/protocols/about/${id}/public`,
    'get',
    { noAuth: true },
    'limit=all',
  );

  const protocol = data?.data;

  const handleBack = () => {
    const savedFilters = sessionStorage.getItem(FILTER_STORAGE_KEY);
    if (savedFilters) {
      navigate(`/research-registry?${savedFilters}`);
    } else {
      navigate('/research-registry');
    }
  };

  if (isLoading) return <DetailPageSkeleton />;

  if (!protocol || !id) {
    return (
      <Box py={rem(60)} ta="center">
        <Paper
          p="xl"
          radius="lg"
          withBorder
          style={{ maxWidth: 450, margin: '0 auto' }}
        >
          <ThemeIcon size={48} radius="xl" color="gray" variant="light" mb="md">
            <IconInfoCircle size={28} />
          </ThemeIcon>
          <Title order={4} mb="xs">
            Protocol Not Found
          </Title>
          <Text c="dimmed" fz="sm" mb="lg">
            The requested research registry record could not be loaded or may no
            longer exist.
          </Text>
          <Button
            variant="light"
            leftSection={<IconArrowLeft size={16} />}
            onClick={handleBack}
          >
            Return to Research Registry
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <Paper bg="white" radius="lg" p={{ base: 'md', sm: 24 }}>
      <Stack gap="xl">
        <ResearchRegistryHeader protocol={protocol} onBack={handleBack} />

        <Grid gutter="xl">
          <Grid.Col span={{ base: 12, md: 9 }}>
            <ResearchRegistrySections protocol={protocol} />
          </Grid.Col>
          {/* Section links, beside the content on wide screens */}
          <Grid.Col span={{ base: 12, md: 3 }} visibleFrom="md">
            <ResearchRegistrySidebar protocol={protocol} />
          </Grid.Col>
        </Grid>
      </Stack>
    </Paper>
  );
}
