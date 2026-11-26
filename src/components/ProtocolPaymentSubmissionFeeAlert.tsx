import {
  Alert,
  AlertProps,
  NumberFormatter,
  rem,
  Stack,
  StackProps,
  Text,
} from '@mantine/core';
import { IconAlertCircleFilled } from '@tabler/icons-react';

interface ProtocolPaymentSubmissionFeeAlertProps {
  submissionFee: number;
  remarks?: string;
  currency: string;
  containerProps?: StackProps;
  alertProps?: AlertProps;
}

export default function ProtocolPaymentSubmissionFeeAlert({
  submissionFee,
  remarks,
  currency,
  containerProps,
  alertProps,
}: ProtocolPaymentSubmissionFeeAlertProps) {
  return (
    <Stack gap={rem(16)} {...containerProps}>
      <Stack gap={0}>
        <Text fz="caption_l" fw={500}>
          Protocol Submission Fee
        </Text>
        <Text fz="caption_l" fw={500} c="gray">
          <NumberFormatter
            prefix={`${currency || 'NPR'}${' '}`}
            value={submissionFee || 0}
            thousandSeparator
          />
        </Text>
      </Stack>

      <Alert
        color="blue.3"
        title="Fee Calculation"
        fz="body_s"
        fw={500}
        icon={<IconAlertCircleFilled color="var(--mantine-color-blue-6)" />}
        classNames={{
          title: 'text-black font-medium',
        }}
        {...alertProps}
      >
        <Text fz="caption_l" c="dimmed" me="md">
          {remarks || '-'}
        </Text>
      </Alert>
    </Stack>
  );
}
