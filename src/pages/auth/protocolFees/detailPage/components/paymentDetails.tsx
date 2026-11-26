import { PAYMENT_STATUS } from '@/constants/protocols';
import { IPayment } from '@/interface/protocol.interface';
import { getPaymentFeeStatusDisplay } from '@/pages/auth/protocolFees/utils/paymentStatusDisplay';
import { ViewLabel } from '@components/ViewComponents/components/ViewBase';
import downloadAuthFile from '@libs/downloadAuthFile';
import {
  ActionIcon,
  Avatar,
  Badge,
  Box,
  Group,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Tooltip,
  UnstyledButton,
} from '@mantine/core';
import {
  IconCircleCheck,
  IconEye,
  IconFileInvoice,
  IconPhoto,
  IconRotate,
} from '@tabler/icons-react';
import { formatDate } from '@utils/date.utils';
import { getRoleDisplayLabel } from '@utils/irc.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { UploadResponse } from '@utils/uploadFile';
import { Field, Note, SectionTitle, formatMoney } from './detail.utils';

const isUploadResponse = (file: UploadResponse | ID): file is UploadResponse =>
  !!file && typeof file === 'object' && 'file' in file;

const IMAGE_TYPES = ['png', 'jpg', 'jpeg', 'gif', 'webp'];

/** "PDF document" / "PNG image" from the file name */
const fileKind = (file: UploadResponse) => {
  const name = String(file?.title || file?.file || '');
  const ext = name.split('?')[0].split('.').pop()?.toLowerCase() ?? '';
  if (!ext || ext === name.toLowerCase())
    return { label: 'File', image: false };
  const image = IMAGE_TYPES.includes(ext);
  return {
    label: `${ext.toUpperCase()} ${image ? 'image' : 'document'}`,
    image,
  };
};

function ProofFile({ file }: { file: UploadResponse }) {
  const kind = fileKind(file);
  return (
    <UnstyledButton
      onClick={() =>
        downloadAuthFile(file?.file as string, 'preview', file?.title)
      }
      p="xs"
      bg="#F9F9F9"
      style={{
        border: '1px dashed var(--mantine-color-gray-3)',
        borderRadius: 'var(--mantine-radius-md)',
      }}
      data-testid="payment-proof-file"
    >
      <Group justify="space-between" wrap="nowrap">
        <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
          <ThemeIcon size={34} radius="md" variant="light" color="blue">
            {kind.image ? (
              <IconPhoto size={18} />
            ) : (
              <IconFileInvoice size={18} />
            )}
          </ThemeIcon>
          <Box style={{ minWidth: 0 }}>
            <Text fz="caption_l" fw={500} c="black" truncate>
              {file?.title || 'Payment proof'}
            </Text>
            <Text fz="caption_m" c="dimmed">
              Payment receipt · {kind.label}
            </Text>
          </Box>
        </Group>
        <Tooltip label="Preview" withArrow>
          <ActionIcon
            component="span"
            variant="subtle"
            color="blue"
            aria-label={`Preview ${file?.title ?? 'payment proof'}`}
          >
            <IconEye size={18} />
          </ActionIcon>
        </Tooltip>
      </Group>
    </UnstyledButton>
  );
}

/** Who verified / reverted the payment */
function Verifier({
  verifier,
  color,
}: {
  verifier: NonNullable<IPayment['updated_by']>;
  color: string;
}) {
  return (
    <Group gap="sm" wrap="nowrap">
      <Avatar
        size="sm"
        src={verifier.image}
        radius="xl"
        name={verifier.fullname}
        color={color}
      />
      <Box>
        <Group gap={6}>
          <Text fz="caption_l" fw={500} c="black">
            {verifier.fullname}
          </Text>
          {verifier.role && (
            <Badge variant="light" color="gray" size="xs" tt="none">
              {getRoleDisplayLabel(verifier.role)}
            </Badge>
          )}
        </Group>
        {verifier.email && (
          <Text fz="caption_m" c="dimmed">
            {verifier.email}
          </Text>
        )}
      </Box>
    </Group>
  );
}

interface PaymentDetailsProps {
  payment?: IPayment | null;
}

export default function PaymentDetails({ payment }: PaymentDetailsProps) {
  const status = payment?.payment_status;
  const { label } = getPaymentFeeStatusDisplay(payment);
  const files = Array.isArray(payment?.payment_proof)
    ? payment.payment_proof.filter(isUploadResponse)
    : [];
  const verifier = payment?.updated_by;

  return (
    <Stack gap="md">
      <SectionTitle>Payment Information</SectionTitle>

      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md" verticalSpacing="md">
        <Field label="Payment status" value={label} />
        <Field label="Deposited by" value={payment?.deposited_by} />
        <Field
          label="Transaction date"
          value={formatDate(payment?.transaction_date) || null}
        />
        <Field
          label="Payment method"
          value={
            payment?.payment_method
              ? normalizeSnakeCase(payment.payment_method)
              : null
          }
        />
        <Field
          label="Protocol submission fee"
          value={formatMoney(
            payment?.protocol_submission_fee,
            payment?.currency,
          )}
        />
        <Field
          label="Deposited / paid amount"
          value={formatMoney(payment?.transaction_amount, payment?.currency)}
        />
      </SimpleGrid>

      <Stack gap={4}>
        <ViewLabel>Payment proof ({files.length})</ViewLabel>
        {files.length > 0 ? (
          files.map((file, index) => <ProofFile key={index} file={file} />)
        ) : (
          <Text fz="caption_l" c="dimmed">
            No proof uploaded.
          </Text>
        )}
      </Stack>

      {payment?.protocol_submission_fee_remarks && (
        <Note color="blue" title="Fee calculation remarks">
          {payment.protocol_submission_fee_remarks}
        </Note>
      )}

      {payment?.remarks && (
        <Note title="Payment remarks">{payment.remarks}</Note>
      )}

      {payment?.is_reverted && (
        <Note
          color="orange"
          title="Verification reverted"
          aside={
            <Badge
              variant="light"
              color="orange"
              size="xs"
              tt="none"
              leftSection={<IconRotate size={12} />}
            >
              Back to pending
            </Badge>
          }
        >
          <Stack gap="xs" data-testid="payment-reverted">
            {verifier && <Verifier verifier={verifier} color="orange" />}
            {payment.verified_date && (
              <Text fz="caption_m" c="dimmed">
                Reverted on {formatDate(payment.verified_date)}
              </Text>
            )}
            <Text fz="caption_l" c="gray.8">
              <Text span fz="caption_l" fw={500}>
                Reason:{' '}
              </Text>
              {payment.verifier_remarks || 'No reason given'}
            </Text>
          </Stack>
        </Note>
      )}

      {status === PAYMENT_STATUS.VERIFIED && verifier?.fullname && (
        <Note
          color="green"
          title="Verified by"
          aside={
            <Badge
              variant="light"
              color="green"
              size="xs"
              tt="none"
              leftSection={<IconCircleCheck size={12} />}
            >
              Verified
            </Badge>
          }
        >
          <Verifier verifier={verifier} color="green" />
        </Note>
      )}
    </Stack>
  );
}

/** Shown in place of the payment section when the protocol has no payment */
export function NoPayment() {
  return (
    <Stack gap="md">
      <SectionTitle>Payment Information</SectionTitle>
      <Text fz="caption_l" c="dimmed">
        No payment has been made for this protocol yet.
      </Text>
    </Stack>
  );
}
