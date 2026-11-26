import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import useTranslation from '@hooks/useTranslation';
import { ActionIcon, Divider, Flex, Stack, Text, Title } from '@mantine/core';
import ProtocolReviewTopbarSkeleton from '@pages/auth/protocolReview/components/protocolReviewSkeletons.tsx/ProtocolReviewTopbarSkeleton';
import { IconArrowLeft, ReactNode } from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router-dom';

interface TitleComponentProps {
  title: ReactNode;
  subtitle: ReactNode;
  action?: ReactNode;
  // Add any props if needed in the future
}

export default function PostApprovalTitleComponent(props: TitleComponentProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams<ProtocolReviewParams>();
  const [protocolData, { isLoading, isPending }] = useProtocolReview({
    protocolId: id as ID,
  });
  if (isLoading || isPending || !protocolData) {
    return <ProtocolReviewTopbarSkeleton />;
  }
  const handleBackClick = () => {
    navigate(-1);
  };
  return (
    <Stack>
      <Flex>
        <Flex gap="sm" className="grow">
          <ActionIcon variant="subtle" onClick={handleBackClick}>
            <IconArrowLeft />
          </ActionIcon>
          <Stack gap={4}>
            <Title order={6}>{props.title}</Title>
            {/* <Text fz="body_s" c="dimmed">
              {props.subtitle}
            </Text> */}
            <Text fz="caption_l" c="gray" fw={500} className="text-wrap">
              {t('protocolReview.topbar.scientificTitle')}:{' '}
              {protocolData?.summary?.public_title ?? ' - '}
            </Text>
            <Text fz="caption_l" c="gray" fw={500} className="text-wrap">
              {t('protocolReview.topbar.protocolTitle')}
              {': '}
              {protocolData?.summary?.protocol_num ?? ' - '}
            </Text>
          </Stack>
        </Flex>
        {props.action}
      </Flex>
      <Divider color="gray.2" />
    </Stack>
  );
}
