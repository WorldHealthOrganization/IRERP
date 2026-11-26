import { PAYMENT_STATUS } from '@/constants/protocols';
import { IProtocolFeeItem } from '@/interface/protocol.interface';
import HoverText from '@components/ProtocolTable/components/HoverText';
import PiCell from '@components/ProtocolTable/components/PiCell';
import ProtocolSummaryCell from '@components/ProtocolTable/components/ProtocolSummaryCell';
import { AUTH_PROTOCOL_FEES_DETAIL_ROUTE } from '@/route-names';
import downloadAuthFile from '@libs/downloadAuthFile';
import {
  ActionIcon,
  Anchor,
  Badge,
  Group,
  Stack,
  Text,
  Tooltip,
  rem,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  IconCalendar,
  IconCheck,
  IconCreditCard,
  IconEye,
  IconPaperclip,
  IconRotate,
} from '@tabler/icons-react';
import { createColumnHelper } from '@tanstack/react-table';
import { formatDate } from '@utils/date.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { UploadResponse } from '@utils/uploadFile';
import { useNavigate } from 'react-router-dom';
import { getPaymentFeeStatusDisplay } from './utils/paymentStatusDisplay';
import AccountUserPaymentVerificationModal, {
  ACCOUNT_PAYMENT_VERIFICATION_MODAL_ID,
} from './accountUserPaymentVerificationModal';

const colHelper = createColumnHelper<IProtocolFeeItem>();

const SERIAL_NO_WIDTH = 52;

const isUploadResponse = (file: UploadResponse | ID): file is UploadResponse =>
  !!file && typeof file === 'object' && 'file' in file;

export default function useProtocolFeesColumns() {
  const theme = useMantineTheme();
  const navigate = useNavigate();

  const openDetail = (row: IProtocolFeeItem) => {
    navigate(AUTH_PROTOCOL_FEES_DETAIL_ROUTE.replace(':id', String(row.id)), {
      state: {
        id: row.id,
        protocol_num: row.protocol_num,
        payment: row.payment,
      },
    });
  };

  const openVerifyModal = (
    payment: IProtocolFeeItem['payment'],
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

  return [
    colHelper.display({
      id: 'sn',
      header: 'S.N',
      meta: { sticky: { left: 0, width: SERIAL_NO_WIDTH } },
      cell: ({ row, table }) => {
        const { pageIndex, pageSize } = table.getState().pagination;
        return (
          <Text fz="caption_l">{pageIndex * pageSize + row.index + 1}</Text>
        );
      },
    }),
    colHelper.accessor('protocol_num', {
      id: 'protocol_num',
      header: 'Protocol',
      meta: { sticky: { left: SERIAL_NO_WIDTH } },
      cell: ({ row }) => (
        <ProtocolSummaryCell
          protocol={row.original}
          title={row.original.scientific_title}
          link={{
            to: AUTH_PROTOCOL_FEES_DETAIL_ROUTE.replace(
              ':id',
              String(row.original.id),
            ),
          }}
        />
      ),
    }),
    colHelper.accessor('primary_investigators', {
      id: 'principal_investigator',
      header: 'Principal investigator',
      cell: ({ row }) => {
        const pis = row.original.primary_investigators ?? [];
        const submitter = row.original.created_by;
        // No PI yet: the submitter
        return (
          <PiCell
            investigators={
              pis.length > 0
                ? pis
                : submitter?.fullname
                  ? [
                      {
                        fullname: submitter.fullname,
                        email: submitter.email,
                        affiliation: ['Submitter'],
                      },
                    ]
                  : []
            }
          />
        );
      },
    }),
    colHelper.accessor('payment.payment_status', {
      id: 'payment',
      header: 'Payment',
      cell: ({ row }) => {
        const { payment_method } = row.original.payment || {};
        const { label, badgeStyles } = getPaymentFeeStatusDisplay(
          row.original.payment,
        );
        return (
          <Stack gap={4} miw={rem(110)}>
            <Badge
              tt="none"
              size="sm"
              fw={500}
              w="fit-content"
              {...badgeStyles}
            >
              {label}
            </Badge>
            {row.original.payment?.is_reverted && (
              <Group gap={4} wrap="nowrap" data-testid="payment-reverted">
                <IconRotate size={13} color={theme.colors.orange[7]} />
                <Text fz="xs" c="orange.8">
                  Verification reverted
                </Text>
              </Group>
            )}
            {payment_method && (
              <Group gap={4} wrap="nowrap">
                <IconCreditCard size={13} color={theme.colors.gray[6]} />
                <Text fz="xs" c="dimmed">
                  {normalizeSnakeCase(payment_method)}
                </Text>
              </Group>
            )}
          </Stack>
        );
      },
    }),
    colHelper.accessor('payment.payment_proof', {
      id: 'payment_proof',
      header: 'Amount & Proof',
      cell: ({ row }) => {
        const { currency, transaction_amount } = row.original.payment || {};
        const files = Array.isArray(row.original.payment?.payment_proof)
          ? row.original.payment.payment_proof.filter(isUploadResponse)
          : [];
        const amount =
          transaction_amount !== undefined &&
          transaction_amount !== null &&
          transaction_amount !== ''
            ? `${currency ?? ''} ${Number(transaction_amount).toLocaleString()}`.trim()
            : null;

        return (
          <Stack gap={4} miw={rem(130)} maw={rem(200)}>
            <Text
              fz="caption_l"
              fw={600}
              c={amount ? 'gray.9' : 'dimmed'}
              style={{ whiteSpace: 'nowrap' }}
            >
              {amount ?? '-'}
            </Text>
            {files.length > 0 ? (
              files.map((file, index) => (
                <Tooltip
                  key={index}
                  label={`Preview ${file?.title ?? 'proof'}`}
                  withArrow
                  openDelay={200}
                >
                  <Anchor
                    component="button"
                    type="button"
                    fz="xs"
                    fw={500}
                    onClick={() =>
                      downloadAuthFile(
                        file?.file as string,
                        'preview',
                        file?.title,
                      )
                    }
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      minWidth: 0,
                    }}
                  >
                    <IconPaperclip size={12} style={{ flexShrink: 0 }} />
                    <Text span fz="xs" truncate>
                      {file?.title || 'Payment proof'}
                    </Text>
                  </Anchor>
                </Tooltip>
              ))
            ) : (
              <Text fz="xs" c="dimmed">
                No proof uploaded
              </Text>
            )}
          </Stack>
        );
      },
    }),
    colHelper.accessor('payment.deposited_by', {
      id: 'deposited_by',
      header: 'Deposited by',
      cell: ({ row }) => {
        const { deposited_by, transaction_date } = row.original.payment || {};
        const date = formatDate(transaction_date);
        if (!deposited_by && !date) {
          return (
            <Text fz="caption_l" c="dimmed">
              -
            </Text>
          );
        }
        return (
          <Stack gap={2} miw={rem(120)} maw={rem(180)}>
            <HoverText
              text={deposited_by || '-'}
              lines={1}
              maw={180}
              fw={500}
            />
            {date && (
              <Group gap={4} wrap="nowrap">
                <IconCalendar size={13} color={theme.colors.gray[6]} />
                <Text fz="xs" c="dimmed">
                  {date}
                </Text>
              </Group>
            )}
          </Stack>
        );
      },
    }),
    colHelper.display({
      id: 'actions',
      header: 'Action',
      cell: ({ row }) => {
        const payment = row.original.payment;
        return (
          <Group gap={4} wrap="nowrap">
            <Tooltip label="View Details">
              <ActionIcon
                variant="light"
                bg="blue.1"
                c="blue.9"
                radius="lg"
                size="md"
                aria-label="View Details"
                onClick={() => openDetail(row.original)}
              >
                <IconEye size={16} />
              </ActionIcon>
            </Tooltip>
            {!!payment?.id &&
              payment.payment_status === PAYMENT_STATUS.VERIFIED && (
                <Tooltip label="Revert Payment Verification">
                  <ActionIcon
                    variant="light"
                    bg="orange.1"
                    c="orange.9"
                    radius="lg"
                    size="md"
                    aria-label="Revert Payment Verification"
                    onClick={() =>
                      openVerifyModal(payment, row.original.protocol_num)
                    }
                  >
                    <IconRotate size={16} />
                  </ActionIcon>
                </Tooltip>
              )}
            {!!payment?.id &&
              payment.payment_status === PAYMENT_STATUS.PENDING && (
                <Tooltip label="Verify Payment">
                  <ActionIcon
                    variant="light"
                    bg="green.1"
                    c="green.9"
                    radius="lg"
                    size="md"
                    aria-label="Verify Payment"
                    onClick={() =>
                      openVerifyModal(payment, row.original.protocol_num)
                    }
                  >
                    <IconCheck size={16} />
                  </ActionIcon>
                </Tooltip>
              )}
          </Group>
        );
      },
    }),
  ];
}
