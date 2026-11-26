import {
  PAYMENT_STATUS_LABELS,
  PROTOCOL_FORM_SUBMISSION_TYPE,
  PROTOCOL_REVIEW_STAGE_TITLE,
  PROTOCOL_STATUS,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import useTranslation from '@hooks/useTranslation';
import {
  Badge,
  Card,
  Flex,
  Group,
  rem,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { formatDistanceToNow } from 'date-fns';
import dayjs from 'dayjs';
import { useParams } from 'react-router-dom';
import { getPaymentBadgeStyles } from '../reviewPages/paymentDetails/utils/getPaymentBagdeColor';
import ProtocolActions from './protocolActions';
import ProtocolReviewTopbarSkeleton from './protocolReviewSkeletons.tsx/ProtocolReviewTopbarSkeleton';
export default function ProtocolReviewTopbar() {
  const { t } = useTranslation();
  const { id, type } = useParams<ProtocolReviewParams>();
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;
  const protocolAppSettings = useAppSettings('protocol_settings');
  const [protocolData, { isLoading, isPending }] = useProtocolReview({
    protocolId: id as ID,
  });
  const isProtocolUnderReview =
    type === PROTOCOL_FORM_SUBMISSION_TYPE.UNDER_REVIEW;

  const canShowProtocolStage = [
    PROTOCOL_STATUS.APPROVED,
    PROTOCOL_STATUS.REJECTED,
  ].includes(protocolData?.summary?.status);

  if (isLoading || isPending || !protocolData) {
    return <ProtocolReviewTopbarSkeleton />;
  }

  return (
    <>
      <Card
        w="full"
        p={rem(24)}
        radius="xxxl"
        shadow="lg"
        withBorder
        className="border border-gray-200"
      >
        <Group w="full" justify="space-between" align="flex-start">
          <Flex flex={1} gap={rem(6)} miw={0} direction="column" wrap="wrap">
            <Title
              order={5}
              w="100%"
              textWrap="wrap"
              style={{ overflowWrap: 'break-word', wordBreak: 'break-word' }}
            >
              {t('protocolReview.topbar.protocolTitle')}
              {': '}
              {protocolData?.summary?.protocol_num ?? ' - '}
            </Title>
            <Stack gap={rem(4)} w="fit-content">
              <Text fz="caption_l" c="gray" fw={500}>
                {t('protocolReview.topbar.submissionDate')}:{' '}
                {protocolData?.summary?.submission_date
                  ? dayjs(protocolData?.summary?.submission_date).format(
                      dateFormat,
                    )
                  : ' - '}
              </Text>
              <Text fz="caption_l" c="gray" fw={500}>
                {t('protocolReview.topbar.submissionBy')}:{' '}
                {protocolData?.summary?.created_by ?? ' - '}
                {protocolData?.summary?.submission_date
                  ? `, (${formatDistanceToNow(
                      new Date(protocolData?.summary?.submission_date),
                      {
                        addSuffix: true,
                      },
                    )})`
                  : ''}
              </Text>
              <Text fz="caption_l" c="gray" fw={500}>
                {t('protocolReview.topbar.ircName')}:{' '}
                {protocolData?.summary?.irc_name ?? ' - '}
              </Text>
              <Text fz="caption_l" c="gray" fw={500} className="text-wrap">
                {t('protocolReview.topbar.scientificTitle')}:{' '}
                {protocolData?.about?.scientific_title ?? ' - '}
              </Text>
              <Group gap={rem(10)} mt={rem(4)}>
                {!!protocolData.summary?.is_amendment && (
                  <Badge
                    variant="filled"
                    c="purple.9"
                    bg="purple.1"
                    fz="caption_m"
                    radius="lg"
                    tt="capitalize"
                    ta="center"
                    px={rem(12)}
                    size={rem(24)}
                    fw={500}
                  >
                    Amendment
                  </Badge>
                )}
                {protocolData?.summary?.status &&
                  !(
                    protocolData.summary?.is_amendment &&
                    protocolData.summary?.status === PROTOCOL_STATUS.APPROVED
                  ) && (
                    <Badge
                      tt="none"
                      radius="lg"
                      size={rem(24)}
                      bg="blue.1"
                      px={rem(12)}
                      fz="caption_m"
                      fw={500}
                      c="blue.10"
                    >
                      {normalizeSnakeCase(protocolData?.summary?.status)}
                    </Badge>
                  )}
                {!canShowProtocolStage && (
                  <Badge
                    fz="caption_m"
                    radius="lg"
                    tt="capitalize"
                    px={rem(12)}
                    ta="center"
                    size={rem(24)}
                    fw={500}
                    c="gray"
                    variant="filled"
                    bg="gray.1"
                  >
                    {isProtocolUnderReview
                      ? t(
                          PROTOCOL_REVIEW_STAGE_TITLE[
                            protocolData?.summary?.stage
                          ],
                        )
                      : normalizeSnakeCase(protocolData?.summary?.stage)}
                  </Badge>
                )}

                {!!protocolAppSettings?.settings?.protocol_payment_required &&
                  !!protocolData?.payment?.payment_status && (
                    <Badge
                      tt="none"
                      radius="lg"
                      size={rem(24)}
                      px={rem(12)}
                      fz="caption_m"
                      fw={500}
                      {...getPaymentBadgeStyles(
                        protocolData?.payment?.payment_status,
                      )}
                    >
                      {
                        PAYMENT_STATUS_LABELS[
                          protocolData?.payment?.payment_status
                        ]
                      }
                    </Badge>
                  )}
              </Group>
            </Stack>
          </Flex>

          <ProtocolActions />
        </Group>
      </Card>
    </>
  );
}
