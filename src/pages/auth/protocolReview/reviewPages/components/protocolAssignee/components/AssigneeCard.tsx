import { PROTOCOL_REVIEWER_STATUS } from '@/constants/protocols';
import { IGrandProtocol } from '@/interface/protocol.interface';
import { RootState } from '@/redux/store';
import Translation from '@components/Translation';
import {
  Avatar,
  Badge,
  Card,
  Group,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconChevronDown,
  IconChevronUp,
  IconCircleCheck,
} from '@tabler/icons-react';
import { useSelector } from 'react-redux';
import ReviewerOverallComment from '../../../reviewAndApproval/reviewSummary/components/ReviewerOverallComment';

export default function AssigneeCard({ data }: { data: IGrandProtocol }) {
  const [opened, { toggle }] = useDisclosure(false);
  const userId = useSelector((state: RootState) => state.user.profile?.id);
  const assigneeDetails = {
    reviewer_name: data?.review_and_approval?.assigned_ms_fullname,
    reviewer_email: data?.review_and_approval?.ms_email,
    reviewer_img: data?.review_and_approval?.profile_img as unknown as string,
    assigned_date: data?.review_and_approval?.ms_assigned_date,
    reviewer_status: PROTOCOL_REVIEWER_STATUS.ACCEPTED,
  };

  return (
    <Card bg="gray.0" radius="xl" withBorder={false}>
      <Stack gap={rem(8)}>
        <Group justify="space-between">
          <Group gap={rem(4)}>
            <ThemeIcon variant="transparent" color="blue.7" size={24}>
              <IconCircleCheck stroke={1.5} />
            </ThemeIcon>
            <Text className="flex gap-x-1  items-center" fw={500}>
              <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.LS.title" />
            </Text>
          </Group>
        </Group>
        <Card
          shadow="xs"
          radius="xl"
          bg="white"
          withBorder
          className="border border-gray-300"
        >
          <Stack gap="sm">
            <Group justify="flex-start" align="flex-start">
              <Group gap="xs" wrap="nowrap">
                <Avatar
                  name={assigneeDetails?.reviewer_name}
                  src={assigneeDetails?.reviewer_img}
                  alt={assigneeDetails?.reviewer_name}
                  radius="full"
                  color="blue"
                  size={40}
                />
                <Stack gap={2}>
                  <Text size="caption_l" fw={500} c="gray.12">
                    {assigneeDetails?.reviewer_name}
                  </Text>

                  <Text size="caption_m" fw={400} c="dimmed">
                    {assigneeDetails?.reviewer_email}
                  </Text>
                </Stack>
              </Group>
              <Badge tt="none" radius="lg" fw={500} c="purple.9" bg="purple.1">
                Secretary
              </Badge>
            </Group>
            <Group justify="space-between">
              <Text
                fz="caption_l"
                fw={500}
                c="blue"
                className="flex gap-x-2 cursor-pointer items-center"
                onClick={toggle}
              >
                {opened ? 'Collapse details' : 'Show details'}
                {opened ? (
                  <IconChevronUp color="gray" size="16px" />
                ) : (
                  <IconChevronDown color="gray" size="16px" />
                )}
              </Text>
            </Group>
            {opened && (
              <ReviewerOverallComment
                title="Your Overall Comment"
                createrId={userId as ID}
              />
            )}
          </Stack>
        </Card>
      </Stack>
    </Card>
  );
}
