import {
  MY_PROTOCOL_FILTER_TABS,
  PROTOCOL_FILTER_TABS,
} from '@/constants/protocols';
import { IProtocolListItem } from '@/interface/protocol.interface';
import ProtocolTable from '@components/ProtocolTable';
import useProtocolTableColumns, {
  IStatus,
} from '@components/ProtocolTable/protocolTableColumns';
import useFilter from '@hooks/useFilter';
import { useUserQuery } from '@hooks/useUserQuery';
import { Container } from '@mantine/core';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { ListProtocolTableHeader } from './components/protocolTableHeader';
import {
  IDefaultQuery,
  ROLE_TABS,
  ROLES,
  TFilterTabs,
} from './types/protocolFilters';

// IRC roles that coordinate the review cycle and see each protocol's next action
const NEXT_ACTION_ROLES = ['secretary', 'secretary_admin', 'admin'];

export interface ListProtocolTableProps {
  defaultQuery: IDefaultQuery;
  isSuperAdmin?: boolean;
  filteredTabs: TFilterTabs;
  url: string;
}

export default function Protocols() {
  const { type, role } = useParams();

  const individualProtocol = type === 'me';

  const { data: userData } = useUserQuery();
  const isSuperAdmin = userData?.data?.is_superuser || false;

  const filteredTabs =
    type === 'all'
      ? PROTOCOL_FILTER_TABS.filter((item) => item.path !== 'draft')
      : (ROLE_TABS[role as ROLES] ?? MY_PROTOCOL_FILTER_TABS);

  const filterTabsWithAllTabs = [
    { path: 'all', label: 'All' },
    ...filteredTabs,
  ];

  const defaultQuery = useMemo(
    (): IDefaultQuery => ({
      status: filterTabsWithAllTabs[0].path,
      stage: '',
      tab: '',
      ...(!isSuperAdmin && !individualProtocol ? { assigned_irc: type } : {}),
    }),
    [isSuperAdmin, type, individualProtocol],
  );
  const { filters } = useFilter({ defaultQuery });
  const getUrl = individualProtocol
    ? 'protocols/about/my-protocols'
    : 'protocols/about';
  const columns = useProtocolTableColumns({
    status: filters.status as IStatus,
    individualProtocol,
    tab: filters.tab,
    stage: filters?.stage,
    showNextAction:
      !individualProtocol &&
      !isSuperAdmin &&
      NEXT_ACTION_ROLES.includes(role as string),
    // An IRC's list: /auth/protocols/<irc id>/<role>
    ircId: /^\d+$/.test(type ?? '') ? type : undefined,
  });

  return (
    <Container
      size="xxxl"
      p="md"
      bg="white"
      c="dimmed"
      w="100%"
      style={{
        borderRadius: 'var(--mantine-radius-md)',
      }}
      data-testid="mock-protocol-module"
    >
      <ProtocolTable<IProtocolListItem>
        columns={columns}
        getUrl={getUrl}
        listHeader={
          <ListProtocolTableHeader
            defaultQuery={defaultQuery}
            isSuperAdmin={isSuperAdmin}
            filteredTabs={filterTabsWithAllTabs}
            url={getUrl}
          />
        }
        queryOptions={{ enabled: !!Object.keys(filters).length }}
      />
    </Container>
  );
}
