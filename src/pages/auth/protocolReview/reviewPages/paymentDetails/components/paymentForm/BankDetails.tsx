import { IBankDetails } from '@/interface/irc-configuration.interface';
import ProtectedImage from '@components/ProtectedImage';
import Translation from '@components/Translation';
import useIrcBankDetails from '@hooks/useIrcBankDetails';
import useTranslation from '@hooks/useTranslation';
import {
  ActionIcon,
  Avatar,
  Box,
  Card,
  Divider,
  Group,
  rem,
  Stack,
  Text,
  Tooltip,
  UnstyledButton,
} from '@mantine/core';
import { useClipboard } from '@mantine/hooks';
import { modals } from '@mantine/modals';
import {
  IconBuildingBank,
  IconCheck,
  IconCopy,
  IconZoomInArea,
} from '@tabler/icons-react';
import { UploadResponse } from '@utils/uploadFile';
import { Fragment, useState } from 'react';

const labelStyle = { whiteSpace: 'nowrap' as const, flexShrink: 0 };

export default function BankDetails({ ircId }: { ircId?: ID }) {
  const bankDetailsData = useIrcBankDetails(ircId);
  const bankDetailsList = bankDetailsData?.data?.data?.results;
  const clipboard = useClipboard({ timeout: 1500 });
  const { t } = useTranslation();

  const openQrModal = (qr: UploadResponse) => {
    modals.open({
      title: <Translation tkey="protocolReview.tabs.payment.bankDetails.qr" />,
      centered: true,
      children: (
        <ProtectedImage
          type="image"
          src={qr?.file}
          alt="Bank QR Code"
          w={rem(420)}
          h={rem(420)}
          radius="md"
          fit="contain"
        />
      ),
    });
  };
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);

  const handleCopyAccountNumber = (accountNumber: string) => {
    clipboard.copy(accountNumber);
    setCopiedAccount(accountNumber);
    setTimeout(() => {
      setCopiedAccount((current) =>
        current === accountNumber ? null : current,
      );
    }, 1500);
  };

  if (!bankDetailsList?.length) return null;

  return (
    <Card
      radius="lg"
      withBorder
      p={rem(16)}
      style={{ borderColor: 'var(--mantine-color-blue-1)' }}
    >
      <Stack gap={rem(14)}>
        <Group gap={rem(10)} align="center">
          <Avatar size={rem(36)} radius="md" bg="blue.1">
            <IconBuildingBank
              size={18}
              color="var(--mantine-color-blue-7)"
              stroke={1.8}
            />
          </Avatar>
          <Text fz="body_s" fw={600} c="gray.11">
            <Translation tkey="protocolReview.tabs.payment.bankDetails.title" />
          </Text>
        </Group>

        <Divider />

        <Stack gap={rem(14)}>
          {bankDetailsList.map((bankDetails: IBankDetails, index: number) => {
            const qrList = bankDetails?.account_qr ?? [];
            return (
              <Box key={bankDetails?.id ?? index}>
                {index > 0 && <Divider mb={rem(14)} />}
                <Group
                  align="center"
                  justify="space-between"
                  wrap="wrap"
                  gap={rem(20)}
                >
                  <Stack gap={rem(10)} style={{ flex: 1, minWidth: rem(240) }}>
                    <Group gap={rem(8)} align="center" wrap="nowrap">
                      <Text fz="caption_l" c="dimmed" style={labelStyle}>
                        <Translation tkey="protocolReview.tabs.payment.bankDetails.bankName" />
                      </Text>
                      <Text
                        fz="caption_l"
                        fw={500}
                        c="gray.10"
                        truncate
                        style={{ flex: 1, minWidth: 0 }}
                      >
                        {bankDetails.bank_name}
                      </Text>
                    </Group>

                    <Group gap={rem(8)} align="center" wrap="nowrap">
                      <Text fz="caption_l" c="dimmed" style={labelStyle}>
                        <Translation tkey="protocolReview.tabs.payment.bankDetails.accountName" />
                      </Text>
                      <Text
                        fz="caption_l"
                        fw={500}
                        c="gray.10"
                        truncate
                        style={{ flex: 1, minWidth: 0 }}
                      >
                        {bankDetails.account_name}
                      </Text>
                    </Group>

                    <Group gap={rem(8)} align="center" wrap="nowrap">
                      <Text fz="caption_l" c="dimmed" style={labelStyle}>
                        <Translation tkey="protocolReview.tabs.payment.bankDetails.accountNumber" />
                      </Text>
                      {/* Value + copy icon are a single tight unit */}
                      <Group
                        gap={rem(4)}
                        align="center"
                        wrap="nowrap"
                        style={{ flex: 1, minWidth: 0 }}
                      >
                        <Text
                          fz="caption_l"
                          fw={600}
                          c="gray.11"
                          ff="monospace"
                          style={{
                            letterSpacing: rem(0.4),
                            flexShrink: 1,
                            minWidth: 0,
                          }}
                        >
                          {bankDetails.account_number}
                        </Text>
                        <Tooltip
                          label={
                            copiedAccount === String(bankDetails.account_number)
                              ? 'Copied!'
                              : 'Copy'
                          }
                          withArrow
                          fz="caption_l"
                          position="top"
                        >
                          <ActionIcon
                            variant="light"
                            color={
                              copiedAccount ===
                              String(bankDetails.account_number)
                                ? 'green'
                                : 'blue'
                            }
                            size={rem(22)}
                            radius="md"
                            style={{ flexShrink: 0 }}
                            onClick={() =>
                              handleCopyAccountNumber(
                                String(bankDetails.account_number),
                              )
                            }
                          >
                            {copiedAccount ===
                            String(bankDetails.account_number) ? (
                              <IconCheck size={12} stroke={2.5} />
                            ) : (
                              <IconCopy size={12} stroke={2} />
                            )}
                          </ActionIcon>
                        </Tooltip>
                      </Group>
                    </Group>
                  </Stack>

                  <Stack gap={rem(6)} align="center" style={{ flexShrink: 0 }}>
                    {qrList.map((qrItem) => (
                      <Fragment key={qrItem?.id}>
                        <Box
                          pos="relative"
                          w="fit-content"
                          className="group"
                          style={{ cursor: 'pointer' }}
                          onClick={() => openQrModal(qrItem)}
                        >
                          <Box
                            style={{
                              padding: rem(5),
                              border: '1px solid var(--mantine-color-gray-2)',
                              borderRadius: rem(10),
                              backgroundColor: 'var(--mantine-color-gray-0)',
                            }}
                          >
                            <ProtectedImage
                              type="image"
                              src={qrItem?.file}
                              alt="Bank QR Code"
                              w={84}
                              h={84}
                              radius="sm"
                              fit="contain"
                            />
                          </Box>
                          <UnstyledButton
                            aria-label={t(
                              'protocolReview.tabs.payment.bankDetails.viewQr',
                            )}
                            onClick={() => openQrModal(qrItem)}
                            className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-visible:opacity-100"
                            style={{
                              borderRadius: rem(10),
                              backgroundColor: 'rgba(0, 0, 0, 0.45)',
                            }}
                          >
                            <IconZoomInArea
                              size={22}
                              color="white"
                              stroke={1.8}
                            />
                          </UnstyledButton>
                        </Box>
                        <Text fz="caption_l" c="dimmed" ta="center">
                          <Translation tkey="protocolReview.tabs.payment.bankDetails.qr" />
                        </Text>
                      </Fragment>
                    ))}
                  </Stack>
                </Group>
              </Box>
            );
          })}
        </Stack>
      </Stack>
    </Card>
  );
}
