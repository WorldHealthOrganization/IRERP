import { IResponse } from '@/interface/api.interface';
import {
  AUTH_EXPLORE_REGISTRIES_ROUTE,
  EXPLORE_REGISTRIES_ROUTE,
  INSTITUTES_ROUTE,
} from '@/route-names';
import { Institute } from '@/validations/institutes.validation';
import { ResearcherRegistry } from '@/validations/researcher.validation';

import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';

import {
  Box,
  Button,
  Card,
  rem,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconArrowLeft, IconBuildingBank } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import InstituteDetailHeader from './components/instituteDetailHeader';
import InstituteDetailSkeleton from './components/instituteDetailSkeleton';
import InstituteDetailTabs, {
  InstituteTabValue,
} from './components/instituteDetailTabs';
import InstituteDetailTopbar from './components/instituteDetailTopbar';
import ResearcherDetailModal from './components/researcherDetailModal';

type TabValue = InstituteTabValue;

export default function InstituteDetailPage() {
  const { instituteId } = useParams<{ instituteId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const isAuthPath = location.pathname.startsWith('/auth');

  const [activeTab, setActiveTab] = useState<TabValue>('researchers');
  const { t } = useTranslation();

  const instituteFetch = useFetch<'get', IResponse<Institute>>(
    `/institutions/${instituteId}/public`,
    'get',
    { noAuth: true, enabled: !!instituteId },
  );
  const institute = instituteFetch.data?.data;

  useEffect(() => {
    if (!instituteId) return;
    const hasInstitutions = searchParams.has('institutions');
    const hasImplementing = searchParams.has('implementing_institution');
    if (hasImplementing && !hasInstitutions) {
      setActiveTab('protocols');
    } else if (!hasInstitutions && !hasImplementing) {
      const params = new URLSearchParams();
      params.set('institutions', instituteId);
      setSearchParams(params, { replace: true });
      setActiveTab('researchers');
    }
  }, [
    instituteId,
    searchParams.has('institutions'),
    searchParams.has('implementing_institution'),
  ]);

  const handleBack = () => {
    const base = isAuthPath
      ? AUTH_EXPLORE_REGISTRIES_ROUTE
      : EXPLORE_REGISTRIES_ROUTE;
    navigate(`${base}/${INSTITUTES_ROUTE}`);
  };

  const handleTabChange = (value: string | null) => {
    const next: TabValue = value === 'protocols' ? 'protocols' : 'researchers';
    setActiveTab(next);
    const params = new URLSearchParams();
    if (next === 'researchers') {
      params.set('institutions', instituteId || '');
    } else {
      params.set('implementing_institution', instituteId || '');
    }
    setSearchParams(params, { replace: true });
  };

  const handleOpenResearcherModal = (researcher: ResearcherRegistry) => {
    const profileId = String(researcher.id || '');
    if (!profileId) return;
    modals.open({
      modalId: 'researcherProfileModal',
      size: 'xl',
      centered: true,
      withCloseButton: false,
      children: <ResearcherDetailModal researcherId={profileId} />,
    });
  };

  const handleNavigateToProtocol = (protocolId: string) => {
    navigate(`/research-registry/${protocolId}`);
  };

  if (instituteFetch.isLoading) {
    return (
      <Box>
        <InstituteDetailSkeleton />
      </Box>
    );
  }

  if (!institute) {
    return (
      <Box py={rem(40)} ta="center">
        <Card
          bg="white"
          radius="lg"
          p="xl"
          withBorder
          style={{ maxWidth: 480, margin: '0 auto' }}
        >
          <Stack align="center" gap="sm">
            <ThemeIcon
              size={48}
              radius="xl"
              color="gray"
              variant="light"
              mb="xs"
            >
              <IconBuildingBank size={28} />
            </ThemeIcon>
            <Title order={4}>
              {t('exploreRegistry.institute.detail.notFound')}
            </Title>
            <Text c="dimmed" fz="sm" ta="center">
              {t('exploreRegistry.institute.detail.notFoundDescription')}
            </Text>
            <Button
              variant="light"
              leftSection={<IconArrowLeft size={16} />}
              onClick={handleBack}
              mt="sm"
            >
              {t('exploreRegistry.institute.detail.back')}
            </Button>
          </Stack>
        </Card>
      </Box>
    );
  }

  return (
    <>
      <InstituteDetailTopbar onBack={handleBack} />
      <InstituteDetailHeader institute={institute} />
      <InstituteDetailTabs
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onOpenResearcher={handleOpenResearcherModal}
        onNavigateToProtocol={handleNavigateToProtocol}
      />
    </>
  );
}
