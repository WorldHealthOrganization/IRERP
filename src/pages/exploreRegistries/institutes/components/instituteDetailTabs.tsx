import { PublicProtocolListItem } from '@/interface/protocol.interface';
import { ResearcherRegistry } from '@/validations/researcher.validation';

import NoData from '@components/Table/NoData';
import List from '@components/List';
import useTranslation from '@hooks/useTranslation';
import { Paper, Tabs } from '@mantine/core';
import { IconMicroscope, IconUserSearch } from '@tabler/icons-react';
import { ColumnDef } from '@tanstack/react-table';
import researcherColumns from './researcherColumns';
import researchersProtocolsColumns from './researchersProtocolsColumns';

export type InstituteTabValue = 'researchers' | 'protocols';

export interface InstituteDetailTabsProps {
  activeTab: InstituteTabValue;
  onTabChange: (value: string | null) => void;
  onOpenResearcher: (researcher: ResearcherRegistry) => void;
  onNavigateToProtocol: (protocolId: string) => void;
}

const InstituteDetailTabs = ({
  activeTab,
  onTabChange,
  onOpenResearcher,
  onNavigateToProtocol,
}: InstituteDetailTabsProps) => {
  const { t } = useTranslation();

  return (
    <Paper bg="white" radius="lg" p="md" withBorder shadow="xs">
      <Tabs value={activeTab} onChange={onTabChange} color="blue">
        <Tabs.List style={{ overflowX: 'auto' }}>
          <Tabs.Tab
            value="researchers"
            leftSection={<IconUserSearch size={16} />}
          >
            {t('exploreRegistry.institute.detail.affiliatedResearchers')}
          </Tabs.Tab>
          <Tabs.Tab
            value="protocols"
            leftSection={<IconMicroscope size={16} />}
          >
            {t('exploreRegistry.institute.detail.implementingSiteResearch')}
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="researchers" pt="md">
          <List<ResearcherRegistry>
            url="/profiles/public/"
            queryOptions={{ noAuth: true }}
            noData={
              <NoData
                notFoundMessage={t(
                  'exploreRegistry.institute.detail.noResearchers',
                )}
                subDesc={t(
                  'exploreRegistry.institute.detail.noResearchersDesc',
                )}
              />
            }
            columns={
              researcherColumns({
                onViewResearcher: onOpenResearcher,
              }) as ColumnDef<ResearcherRegistry>[]
            }
            hidePagination={false}
          />
        </Tabs.Panel>

        <Tabs.Panel value="protocols" pt="md">
          <List<PublicProtocolListItem>
            url="/protocols/about/public"
            queryOptions={{ noAuth: true }}
            noData={
              <NoData
                notFoundMessage={t(
                  'exploreRegistry.institute.detail.noProtocols',
                )}
                subDesc={t('exploreRegistry.institute.detail.noProtocolsDesc')}
              />
            }
            columns={
              researchersProtocolsColumns({
                onNavigateToDetail: onNavigateToProtocol,
              }) as ColumnDef<PublicProtocolListItem>[]
            }
            hidePagination={false}
          />
        </Tabs.Panel>
      </Tabs>
    </Paper>
  );
};

export default InstituteDetailTabs;
