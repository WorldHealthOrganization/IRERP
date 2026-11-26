import { IRC } from '@/interface/irc.interface';
import { TFollowUps } from '@/validations/followup.validation';
import downloadAuthFile from '@libs/downloadAuthFile';
import {
  Button,
  Card,
  Divider,
  Flex,
  Group,
  NumberFormatter,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { IconNotes } from '@tabler/icons-react';
import { useRolePermission } from '@utils/rolePermissions';
import { UploadResponse } from '@utils/uploadFile';
import dayjs from 'dayjs';
import React from 'react';
import { useParams } from 'react-router-dom';
import { getFollowUpFieldsColor } from '../../utils/followUp.utils';
import useFollowUpHook from '../../utils/useFollowUpHook';
import DocumentFollowupAction from './documentFollowupAction';
export default function PaymentProof({
  paymentProof,
  ircDetails,
}: {
  paymentProof: UploadResponse[];
  ircDetails: IRC;
}) {
  const theme = useMantineTheme();
  const { id } = useParams();
  const { isSuperAdmin } = useRolePermission({ ircId: id });
  const { canMarkFollowUp, canUpdateFollowUp, followUpWithField } =
    useFollowUpHook({
      ircId: id,
      isRenewal: ircDetails?.under_renewal,
      options: { enabled: !!ircDetails },
    });
  const dataPaymentProof = followUpWithField('payment_proof');
  const colors = getFollowUpFieldsColor(dataPaymentProof, isSuperAdmin, {
    theme,
  });

  return (
    <>
      <Card
        p={rem(24)}
        radius={rem(16)}
        shadow="sm"
        withBorder
        bg={colors?.bg || 'transparent'}
        style={{
          borderWidth: 1,
          borderColor: colors?.border || theme.colors.gray[4],
        }}
      >
        <Stack align="left" gap={rem(16)}>
          <Group justify="space-between">
            <Group gap={rem(8)}>
              <IconNotes size={22} color="gray" />
              <Text size="body_l" fw={600}>
                Payment Proof
              </Text>
            </Group>
            <DocumentFollowupAction
              data={followUpWithField('payment_proof') as TFollowUps}
              canMarkFollowUp={canMarkFollowUp('payment_proof')}
              canUpdateFollowUp={canUpdateFollowUp('payment_proof')}
              ircDetails={ircDetails}
              currentValue={{
                payment_proof: paymentProof,
                paid_amount: ircDetails?.supporting_document?.paid_amount,
                currency: ircDetails?.supporting_document?.currency,
              }}
              isSection
              section="payment_proof"
              fieldName={'payment_proof'}
              fieldGroup={'supporting-documents'}
              fieldTitle={'Payment Proof'}
            />
          </Group>
          <Flex justify="space-between" align="flex-start">
            <Button
              style={{
                shadow: 'sm',
                border: '1px solid #B4C7F8',
              }}
              fs={'caption_l'}
              fw={500}
              size="sm"
              variant="default"
              w="fit-content"
              leftSection={<IconNotes size={16} color="blue" />}
              onClick={() => downloadAuthFile(paymentProof[0]?.file as string)}
            >
              Payment Proof
            </Button>
          </Flex>
          <Stack gap={rem(4)} w={'full'}>
            <Group justify="start" mb={rem(6)}>
              <NumberFormatter
                style={{
                  fontWeight: 400,
                  fontSize: 14,
                  color: theme.colors.gray[6],
                }}
                prefix={`${ircDetails?.supporting_document?.currency} `}
                value={ircDetails?.supporting_document?.paid_amount}
                thousandSeparator
              />
            </Group>
            {ircDetails?.under_renewal && paymentProof?.length > 0 && (
              <>
                <Divider variant="dashed" />

                {paymentProof.map((item, i) => (
                  <React.Fragment key={i}>
                    <Group justify="space-between" mb={rem(6)}>
                      <Text size="caption_l" fw={400} c="dimmed">
                        {item?.title}
                      </Text>
                      <Text size="caption_m" fw={500} c="gray.5">
                        {dayjs(item?.created_at).format('MMM D, YYYY')}
                      </Text>
                    </Group>

                    {i < paymentProof.length - 1 && (
                      <Divider variant="dashed" />
                    )}
                  </React.Fragment>
                ))}
              </>
            )}
          </Stack>
        </Stack>
      </Card>
    </>
  );
}
