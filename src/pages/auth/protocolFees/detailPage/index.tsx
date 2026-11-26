import { IResponse } from '@/interface/api.interface';
import { IPayment, IProtocolFeeDetail } from '@/interface/protocol.interface';
import AccountUserPaymentVerificationModal, {
  ACCOUNT_PAYMENT_VERIFICATION_MODAL_ID,
} from '@/pages/auth/protocolFees/accountUserPaymentVerificationModal';
import { AUTH_PROTOCOL_FEES_ROUTE } from '@/route-names';
import useFetch from '@hooks/useFetch';
import {
  Button,
  Container,
  Grid,
  Paper,
  Skeleton,
  Stack,
  Text,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconArrowLeft } from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router-dom';
import PaymentMessageDrawer from '@pages/auth/conversations/PaymentMessageDrawer';
import PaymentDetails, { NoPayment } from './components/paymentDetails';
import ProtocolFeeHeader from './components/protocolFeeHeader';
import SponsorAndBudgetDetails from './components/sponsorAndBudgetDetails';

export default function ProtocolFeeDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data, isLoading, isError } = useFetch<
    'get',
    IResponse<IProtocolFeeDetail>
  >(`/protocols/about/${id}/account-protocol-detail`, 'get', { enabled: !!id });

  const openVerifyModal = (
    payment?: IPayment | null,
    protocol_num?: string,
  ) => {
    modals.open({
      modalId: ACCOUNT_PAYMENT_VERIFICATION_MODAL_ID,
      children: (
        <AccountUserPaymentVerificationModal
          payment={payment}
          protocol_num={protocol_num}
        />
      ),
      size: 'md',
      centered: true,
      withCloseButton: false,
    });
  };

  if (isLoading) {
    return (
      <Container size="xxxl" py="md">
        <Stack gap="md">
          <Paper bg="white" radius="lg" p="md" withBorder>
            <Stack gap="sm">
              <Skeleton h={30} w={200} radius="sm" />
              <Skeleton h={20} w={350} radius="sm" />
              <Skeleton h={50} w="100%" radius="md" />
            </Stack>
          </Paper>
          <Grid gutter="md">
            <Grid.Col span={{ base: 12, lg: 6 }}>
              <Skeleton h={300} radius="lg" />
            </Grid.Col>
            <Grid.Col span={{ base: 12, lg: 6 }}>
              <Skeleton h={300} radius="lg" />
            </Grid.Col>
          </Grid>
        </Stack>
      </Container>
    );
  }

  if (isError || !data?.data) {
    return (
      <Container size="xxxl" py="xl">
        <Paper
          bg="white"
          radius="lg"
          p="xl"
          withBorder
          style={{ textAlign: 'center' }}
        >
          <Stack align="center" gap="md">
            <Text fz="md" c="dimmed">
              The protocol fee detail you're looking for doesn't exist or has
              been removed.
            </Text>
            <Button
              variant="outline"
              size="sm"
              leftSection={<IconArrowLeft size={16} />}
              onClick={() => navigate(AUTH_PROTOCOL_FEES_ROUTE)}
            >
              Back to Protocol Fees
            </Button>
          </Stack>
        </Paper>
      </Container>
    );
  }

  const detailData = data.data;
  const payment = detailData?.payment_detail ?? detailData?.payment;
  const sponsorAndBudget = detailData?.sponsorship_budget;
  const protocolNum = detailData?.protocol_num;

  return (
    <Container
      size="xxxl"
      p={{ base: 'sm', sm: 'md' }}
      bg="white"
      w="100%"
      style={{ borderRadius: 'var(--mantine-radius-md)' }}
      data-testid="protocol-fee-detail-page"
    >
      <Stack gap="lg">
        <ProtocolFeeHeader
          payment={payment}
          sponsorAndBudget={sponsorAndBudget}
          protocolNum={protocolNum}
          onVerifyModalOpen={() => openVerifyModal(payment, protocolNum)}
          actions={
            id && (
              <PaymentMessageDrawer
                kind="protocol_fee"
                protocolId={id}
                title={protocolNum || String(id)}
              />
            )
          }
        />

        <Grid gutter="lg" align="flex-start">
          <Grid.Col span={{ base: 12, lg: 7 }}>
            {payment ? <PaymentDetails payment={payment} /> : <NoPayment />}
          </Grid.Col>

          <Grid.Col span={{ base: 12, lg: 5 }}>
            {sponsorAndBudget ? (
              <SponsorAndBudgetDetails data={sponsorAndBudget} />
            ) : (
              <Paper p="md" radius="md" withBorder>
                <Text fz="caption_l" c="dimmed">
                  No sponsor or budget details for this protocol.
                </Text>
              </Paper>
            )}
          </Grid.Col>
        </Grid>
      </Stack>
    </Container>
  );
}
