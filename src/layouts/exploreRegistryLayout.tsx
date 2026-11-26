import { IListReponse } from '@/interface/api.interface';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import {
  Badge,
  Box,
  Card,
  Flex,
  rem,
  SegmentedControl,
  Text,
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { createRoutePath } from '@utils/route.utils';
import { useCallback, useMemo } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

type CountKey =
  'registry' | 'member-registry' | 'institutes' | 'researchers-registry';

type TabType = {
  id: CountKey;
  value: string;
  label: React.ReactNode;
};

type ExploreRegistriesLayoutProps = {
  route: string;
  registryType?: 'guest' | 'auth';
};

const ExploreRegistryLayout = ({
  route,
  registryType,
}: ExploreRegistriesLayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { settings } = usePlatformSettings();

  const ircCountFetch = useFetch<'get', IListReponse<unknown>>(
    '/irc/public/',
    'get',
    { noAuth: true },
  );
  const memberCountFetch = useFetch<'get', IListReponse<unknown>>(
    '/irc/members/public/',
    'get',
    { noAuth: true },
  );
  const instituteCountFetch = useFetch<'get', IListReponse<unknown>>(
    '/institutions/public/',
    'get',
    { noAuth: true },
  );
  const researcherCountFetch = useFetch<'get', IListReponse<unknown>>(
    '/profiles/public/',
    'get',
    { noAuth: true },
  );

  const getCount = useCallback(
    (data: IListReponse<unknown> | undefined): number => data?.data?.count ?? 0,
    [],
  );

  const counts = useMemo(
    () => ({
      registry: getCount(ircCountFetch.data),
      'member-registry': getCount(memberCountFetch.data),
      institutes: getCount(instituteCountFetch.data),
      'researchers-registry': getCount(researcherCountFetch.data),
    }),
    [
      getCount,
      ircCountFetch.data,
      memberCountFetch.data,
      instituteCountFetch.data,
      researcherCountFetch.data,
    ],
  );

  const tabs: TabType[] = [
    {
      id: 'registry',
      value: 'irc-registry',
      label: (
        <Translation
          tkey="exploreRegistry.ircRegistry.tabTitle"
          options={{ IRC: settings?.erc_name }}
        />
      ),
    },
    {
      id: 'member-registry',
      value: 'member-registry',
      label: (
        <Translation
          tkey="exploreRegistry.memberRegistry.tabTitle"
          options={{ IRC: settings?.erc_name }}
        />
      ),
    },
    {
      id: 'institutes',
      value: 'institutes',
      label: <Translation tkey="exploreRegistry.institute.tabTitle" />,
    },
    {
      id: 'researchers-registry',
      value: 'researchers-registry',
      label: <Translation tkey="exploreRegistry.researcherRegistry.tabTitle" />,
    },
  ];

  const activeTab =
    tabs.find((tab) => location.pathname.includes(tab.value))?.value ??
    tabs[0].value;

  const handleTabChange = (value: string) => {
    const path = createRoutePath(
      {
        type: value,
      },
      route,
    );
    navigate(path);
  };
  const isMobile = useMediaQuery('(max-width: 768px)');

  return (
    <Box
      {...(registryType === 'guest' ? { mt: rem(56), mb: rem(80) } : { ml: 0 })}
    >
      <SegmentedControl
        value={activeTab}
        orientation={isMobile ? 'vertical' : 'horizontal'}
        fullWidth
        w={{ base: '100%', md: '70%' }}
        onChange={handleTabChange}
        data={tabs.map((tab) => ({
          value: tab.value,
          label: (
            <Flex justify="space-between" gap={4} align="center" wrap="nowrap">
              <Text size="sm">{tab.label}</Text>
              {counts[tab.id] > 0 && (
                <Badge
                  size="xs"
                  bg="blue.1"
                  c="blue.9"
                  style={{ flexShrink: 0 }}
                >
                  {counts[tab.id]}
                </Badge>
              )}
            </Flex>
          ),
        }))}
        mb={rem(32)}
      />

      <Card bg="white" radius="xl" p={0} m={0} shadow="none">
        <Outlet />
      </Card>
    </Box>
  );
};

export default ExploreRegistryLayout;
