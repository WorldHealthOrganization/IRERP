import {
  IPostApprovalReport,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import { ROUTEMAP } from '@/route-names';
import Translation from '@components/Translation';
import {
  Badge,
  Button,
  Card,
  Group,
  Stack,
  Text,
  ThemeIcon,
  rem,
} from '@mantine/core';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconArrowRight, IconWalk } from '@tabler/icons-react';
import { createRoutePath } from '@utils/route.utils';
import { useNavigate, useParams } from 'react-router-dom';
export default function PostApprovalReportCard({
  data,
  count = 0,
}: {
  data: IPostApprovalReport;
  count: number;
}) {
  const navigate = useNavigate();
  const { id } = useParams<ProtocolReviewParams>();
  const { isAmendment } = useProtocolReviewUtils({
    protocolId: id,
  });
  const protocolReviewRoute = createRoutePath(
    {
      id: id as string,
      reportType: data?.id,
    },
    ROUTEMAP.PROTOCOL_REVIEW_POST_APPROVAL_ROUTE,
  );

  const isDisabled = isAmendment
    ? !['amendment_report', 'monitoring_report'].includes(data.key)
    : false;

  return (
    <Card
      radius="xxl"
      bg="white"
      withBorder
      shadow="sm"
      w="100%"
      h="100%"
      className="shadow shadow-[var(--mantine-color-gray-1)]"
    >
      <Stack flex={1}>
        <Group justify="space-between">
          <ThemeIcon variant="transparent">
            <IconWalk stroke={2} />
          </ThemeIcon>
          {!!count && (
            <Badge bg="blue.1" tt="none" radius="xl" size="sm" c="blue.9">
              {`${count} New Request`}
            </Badge>
          )}
        </Group>
        <Stack gap={rem(2)} flex={1}>
          <Text fz="body_m" fw={500}>
            <Translation tkey={data.title} />
          </Text>
          <Text fz="caption_l" c="dimmed" fw={400}>
            <Translation tkey={data.desc} />
          </Text>
        </Stack>
        <Button
          variant="light"
          w="full"
          type="button"
          radius="xl"
          fz="caption_l"
          fw={500}
          disabled={isDisabled}
          rightSection={
            <ThemeIcon
              aria-disabled={isDisabled}
              variant="transparent"
              color={isDisabled ? 'gray' : 'black'}
            >
              <IconArrowRight size={16} stroke={1.5} />
            </ThemeIcon>
          }
          onClick={() => navigate(protocolReviewRoute)}
        >
          <Translation tkey="postApproval.viewLabel" />
        </Button>
      </Stack>
    </Card>
  );
}
