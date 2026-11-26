import { IProtocolFeeItem } from '@/interface/protocol.interface';
import List from '@components/List';
import NoData from '@components/Table/NoData';
import { Container, Title } from '@mantine/core';
import useProtocolFeesColumns from './protocolFeesColumns';
import ProtocolFeesFilters from './protocolFeesFilters';

export default function ProtocolFees() {
  const columns = useProtocolFeesColumns();

  return (
    <Container
      size="xxxl"
      p={{ base: 'sm', sm: 'md' }}
      bg="white"
      c="dimmed"
      w="100%"
      style={{
        borderRadius: 'var(--mantine-radius-md)',
      }}
    >
      <List<IProtocolFeeItem>
        url="protocols/about/account-protocols"
        columns={columns}
        title={
          <Title order={6} c="black">
            Protocol Fees
          </Title>
        }
        listHeader={<ProtocolFeesFilters />}
        noData={
          <NoData notFoundMessage="No protocols have been submitted for fee verification." />
        }
      />
    </Container>
  );
}
