import { Stack } from '@mantine/core';
import IrcMembersTable from '../components/IrcMembersTable';
import ProtocolStatusChart from '../components/ProtocolStatusChart';
import SummaryCards from '../components/SummaryCards';
import TurnaroundTimeChart from '../components/TurnaroundTimeChart';

export default function DashboardTab({ query }: { query: string }) {
  return (
    <Stack gap="xl">
      <SummaryCards query={query} />
      <ProtocolStatusChart query={query} />
      <TurnaroundTimeChart query={query} />
      <IrcMembersTable query={query} />
    </Stack>
  );
}
