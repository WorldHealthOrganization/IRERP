import { IResponse } from '@/interface/api.interface';
import {
  IReviewerPayable,
  IReviewerPaymentStats,
} from '@/interface/reviewerPayment.interface';
import List from '@components/List';
import NoData from '@components/Table/NoData';
import useFetch from '@hooks/useFetch';
import useFilter from '@hooks/useFilter';
import {
  Card,
  Container,
  Flex,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import FormElements from '@components/Form/Elements';
import {
  formatNpr,
  MY_PAYMENTS_URL,
} from '@pages/auth/reviewerPayments/reviewerPayments.constants';
import PaymentMessagesDrawer from '@pages/auth/conversations/components/PaymentMessagesDrawer';
import { useSearchParams } from 'react-router-dom';
import myPaymentColumns from './myPaymentColumns';

const statusOptions = [
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
];

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Card withBorder radius="md" p="sm">
      <Text fz="caption_m" c="dimmed" tt="uppercase" fw={500}>
        {label}
      </Text>
      <Text fz="body_m" fw={600} c="gray.12">
        {value}
      </Text>
    </Card>
  );
}

/** A reviewer's own review payments across IRCs. */
export default function MyReviewPayments() {
  const [searchParams] = useSearchParams();
  const { filters, setFilters } = useFilter<{ status?: string }>();

  // Same query key as the List below, so this reads the cached response
  const mine = useFetch<
    'get',
    IResponse<{ stats?: IReviewerPaymentStats; results?: IReviewerPayable[] }>
  >(MY_PAYMENTS_URL, 'get', {}, searchParams.toString());
  const stats = mine.data?.data?.stats;
  // IRCs the reviewer has payments from (to write to their account team)
  const ircs = Array.from(
    new Map(
      (mine.data?.data?.results ?? []).map((row) => [
        String(row.irc),
        { id: row.irc, name: row.irc_name },
      ]),
    ).values(),
  );

  return (
    <Container
      size="xxxl"
      p={{ base: 'sm', sm: 'md' }}
      bg="white"
      c="dimmed"
      w="100%"
      style={{ borderRadius: 'var(--mantine-radius-md)' }}
      data-testid="my-review-payments-page"
    >
      <Stack gap="md">
        <SimpleGrid cols={{ base: 2, md: 4 }} data-testid="my-payment-stats">
          <StatCard label="Paid" value={formatNpr(stats?.paid_amount)} />
          <StatCard label="Paid reviews" value={stats?.paid_count ?? 0} />
          <StatCard label="Pending" value={formatNpr(stats?.pending_amount)} />
          <StatCard label="Pending reviews" value={stats?.pending_count ?? 0} />
        </SimpleGrid>
        <List<IReviewerPayable>
          url={MY_PAYMENTS_URL}
          columns={myPaymentColumns()}
          hideSorting
          containerProps={{ p: 0 }}
          title={
            <Stack gap={2}>
              <Title order={6} c="black">
                My Review Payments
              </Title>
              <Text fz="caption_m" c="dimmed">
                You are paid once per review cycle after you submit your review.
                Payments are made monthly by the IRC.
              </Text>
            </Stack>
          }
          listHeader={
            <Flex gap="xs" align="center">
              <PaymentMessagesDrawer ircs={ircs} />
              <FormElements
                type="select"
                value={filters?.status}
                placeholder="Status"
                data={statusOptions}
                size="xs"
                clearable
                onChange={(value: string) => setFilters({ status: value })}
              />
            </Flex>
          }
          noData={<NoData notFoundMessage="No review payments yet." />}
        />
      </Stack>
    </Container>
  );
}
