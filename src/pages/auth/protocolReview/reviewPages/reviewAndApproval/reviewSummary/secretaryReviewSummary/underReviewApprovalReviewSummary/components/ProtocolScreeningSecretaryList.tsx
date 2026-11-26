import {
  PROTOCOL_REVIEWER_ROLES,
  PROTOCOL_REVIEWER_STATUS,
} from '@/constants/protocols';
import {
  ActionIcon,
  Box,
  Card,
  Collapse,
  Divider,
  Flex,
  Group,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import ReviewerProfileWrapperSkeleton from '@pages/auth/protocolReview/components/protocolReviewSkeletons.tsx/reviewAndApprovalSkeletons.tsx/ReviewerProfileWrapperSkeleton';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import ProtocolAssignee from '@pages/auth/protocolReview/reviewPages/components/protocolAssignee';
import ReviewerProfileWrapper from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/components/ReviewerProfileWrapper';
import { IconChevronDown, IconChevronUp, IconUsers } from '@tabler/icons-react';
import { isNotEmptyArray } from '@utils/array.utils';
import ReviewerDetails from '../../../components/protocolReviewers/components/ReviewerDetails';

export default function ProtocolScreeningSecretaryList() {
  const { isAssistantSecretaryRole } = useProtocolReviewUtils({});
  const [protocolReviewers, { isLoading, isPending }] = useProtocolReviewer({
    filters: `reviewer_role=${PROTOCOL_REVIEWER_ROLES.ASSISTANT_SECRETARY}&reviewer_status=${PROTOCOL_REVIEWER_STATUS.ACCEPTED}`,
  });
  const [secretaryMgmtOpened, { toggle }] = useDisclosure(
    !isAssistantSecretaryRole,
  );

  if (isLoading || isPending) return <ReviewerProfileWrapperSkeleton />;

  return (
    <>
      <Card withBorder radioGroup="lg" radius="xl">
        <Card.Section inheritPadding pt="md" pb={0}>
          <Flex justify="space-between" onClick={toggle}>
            <Box>
              <Text fw={500}>Secretary Management</Text>
              <Text fz="caption_m" c="dimmed">
                This section enables the assignment of secretaries and provides
                access to the comments they have submitted.
              </Text>
            </Box>
            <ActionIcon variant="subtle">
              {secretaryMgmtOpened ? <IconChevronUp /> : <IconChevronDown />}
            </ActionIcon>
          </Flex>
        </Card.Section>
        <Collapse in={secretaryMgmtOpened}>
          <>
            <Divider my="md" />
            <Card shadow="none" bg="gray.0" radius="xl">
              <Stack>
                <ProtocolAssignee designType="card" />
                {isNotEmptyArray(protocolReviewers) &&
                  !isAssistantSecretaryRole && (
                    <Stack gap={rem(8)}>
                      <Group justify="space-between">
                        <Group gap={rem(4)}>
                          <ThemeIcon variant="transparent" color="blue.7">
                            <IconUsers size={20} />
                          </ThemeIcon>
                          <Text className="flex gap-x-1  items-center" fw={500}>
                            Screening Assistant Secretary
                          </Text>
                        </Group>
                      </Group>
                      <Stack gap={rem(8)}>
                        {protocolReviewers
                          .sort((a) =>
                            a.reviewer_status ===
                            PROTOCOL_REVIEWER_STATUS.ACCEPTED
                              ? -1
                              : 1,
                          )
                          .map((a, i) => (
                            <ReviewerProfileWrapper data={a} key={i}>
                              <>
                                <ReviewerDetails
                                  data={a}
                                  displayComment={true}
                                />
                              </>
                            </ReviewerProfileWrapper>
                          ))}
                      </Stack>
                    </Stack>
                  )}
              </Stack>
            </Card>
          </>
        </Collapse>
      </Card>
    </>
  );
}
