import { TFollowUps } from '@/validations/followup.validation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import {
  Card,
  Flex,
  Group,
  rem,
  ScrollAreaAutosize,
  Skeleton,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { IconArrowForward } from '@tabler/icons-react';
import FollowUpOldNewValue from '../followupOldNewValue';
import FollowUpReviewComment from '../FollowUpReviewComment';
import FollowUpAction from './components/FollowUpAction';

const FollowUpReviewUpdate = ({
  followUps,
  isFollowUpsLoading = false,
}: {
  followUps: TFollowUps[];
  isFollowUpsLoading?: boolean;
}) => {
  const theme = useMantineTheme();
  const { settings } = usePlatformSettings();

  return (
    <Stack gap={rem(0)} w="full" mb={rem(16)}>
      <Stack gap={rem(4)} w="full">
        <Text size="body_l" w="full" fw={500}>
          Review Updates
        </Text>
        <Text size="body_s" fw={400} mb="md" w="full" c="dimmed">
          The {settings?.erc_name} has submitted updates for the flagged
          follow-up items.
          <br />
          Review each item and take action by approving or requesting
          clarification.
        </Text>
      </Stack>
      <Card
        w="full"
        bg="blue.1"
        radius="lg"
        p="xs"
        withBorder
        style={{ borderWidth: 2, borderColor: theme.colors.blue[7] }}
      >
        <Stack gap={rem(6)} w="full">
          <Text fw={500} c={theme.colors.blue[10]} size="caption_l">
            Updates by {settings?.erc_name} Admin
          </Text>
          <ScrollAreaAutosize
            mah="60dvh"
            w="full"
            scrollbars="y"
            offsetScrollbars
          >
            <Stack gap={rem(8)} w="full">
              {followUps.length > 0 ? (
                followUps?.map((item, index) => {
                  return (
                    <Skeleton w="full" visible={isFollowUpsLoading} key={index}>
                      <Card
                        w="full"
                        bg="white"
                        className="overflow-x-hidden"
                        radius="md"
                        p="xs"
                      >
                        <Group
                          w="full"
                          justify="space-between"
                          align="flex-start"
                          miw={0}
                        >
                          <Text fw={600} size="body_s">
                            {item?.fields[0]?.field_title}
                          </Text>
                          <FollowUpAction data={item} />
                        </Group>
                        <Flex
                          flex={1}
                          gap={rem(2)}
                          miw={0}
                          direction="column"
                          wrap="wrap"
                        >
                          <Stack gap={rem(2)}>
                            {item?.content && (
                              <FollowUpReviewComment
                                content={item?.content}
                                role="super_admin"
                              />
                            )}
                            {item?.irc_feedback && (
                              <>
                                <Group
                                  gap={rem(4)}
                                  wrap="nowrap"
                                  align="flex-start"
                                  justify="flex-start"
                                >
                                  <IconArrowForward
                                    size={24}
                                    color="gray"
                                    stroke={1.5}
                                  />
                                  <FollowUpReviewComment
                                    content={item?.irc_feedback}
                                    role="irc_admin"
                                  />
                                </Group>
                              </>
                            )}
                          </Stack>
                        </Flex>

                        <FollowUpOldNewValue item={item} />
                      </Card>
                    </Skeleton>
                  );
                })
              ) : (
                <Card>
                  <Text c="dimmed">
                    No new updates have been submitted by the IRC for the
                    flagged items. You may still proceed with the review to
                    approve or decline the application, or add new follow-up
                    items if further information is required.
                  </Text>
                </Card>
              )}
            </Stack>
          </ScrollAreaAutosize>
        </Stack>
      </Card>
    </Stack>
  );
};

export default FollowUpReviewUpdate;
