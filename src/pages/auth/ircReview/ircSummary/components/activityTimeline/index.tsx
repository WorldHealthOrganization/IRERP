import { IListReponse } from '@/interface/api.interface';
import { TActivityTimeline } from '@/validations/activityTimeline.validation';
import { TFollowUps } from '@/validations/followup.validation';
import ProfileAvatar from '@components/profile/viewProfile';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import cax from '@libs/cax';
import {
  Button,
  Flex,
  Group,
  Loader,
  Paper,
  rem,
  ScrollAreaAutosize,
  Stack,
  Text,
  Timeline,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconFlag, IconPointFilled } from '@tabler/icons-react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { isNotEmptyArray } from '@utils/array.utils';
import { prettyJoin } from '@utils/stringUtils';
import dayjs from 'dayjs';
import { useCallback, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ActivitySkeleton from '../skeleton/activitySkeleton';
import ActivityTimelineDetailsModal from './components/ActivityTimelineDetailsModal';
import SystemValidationTimeline from './components/systemValidationTimeline';

export default function ActivityTimeline() {
  const { id } = useParams();
  const navigate = useNavigate();
  const settings = usePlatformSettings();

  const {
    data,
    error: _e,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    status,
  } = useInfiniteQuery({
    queryKey: ['/irc/activity-timelines/', `irc=${id}`],
    queryFn: async ({ pageParam }) => {
      return await cax()
        .get<IListReponse<TActivityTimeline<TFollowUps>>>(
          `/irc/activity-timelines/?irc=${id}&offset=${pageParam}&limit=10`,
        )
        .then((res) => res?.data?.data)
        .catch((err) => err?.response?.data);
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, _pages, lastPageParam) => {
      const hasNextPage: boolean = !!lastPage?.next;
      return hasNextPage ? lastPageParam + 10 : undefined;
    },
    retry: false,
  });
  const activities = data?.pages?.flatMap((page) => page?.results);
  const isLoading = false;

  // handling infinite scroll behaviour
  const scrollRef = useRef<HTMLDivElement>(null);
  const hasReachedBottomRef = useRef(false);
  const _handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    const buffer = 5;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const isAtBottom = distanceFromBottom <= buffer;

    if (isAtBottom && !hasReachedBottomRef.current) {
      hasReachedBottomRef.current = true;
      if (hasNextPage && !isFetching) fetchNextPage();
    }

    if (!isAtBottom && hasReachedBottomRef.current) {
      hasReachedBottomRef.current = false;
    }
  }, [hasNextPage, isFetchingNextPage, status]);

  return (
    <>
      <Stack>
        <Text
          size="body_m"
          fw={400}
          truncate
          w="100%"
          miw={0}
          lineClamp={4}
          style={{
            whiteSpace: 'normal',
            wordBreak: 'break-word',
            overflowWrap: 'break-word',
          }}
        >
          <Translation tkey="activityTimeline.title" />
        </Text>
        <ScrollAreaAutosize
          p={0}
          type="scroll"
          viewportRef={scrollRef}
          mah="80dvh"
          onScrollPositionChange={_handleScroll}
          scrollbars="y"
          offsetScrollbars="y"
          // onBottomReached={() => {
          //   if (hasNextPage && !isFetching) fetchNextPage();
          // }}
        >
          <Timeline
            active={
              isLoading
                ? 0
                : isNotEmptyArray(activities)
                  ? activities?.length
                  : 0
            }
            color="gray.4"
            bulletSize={20}
            lineWidth={1}
          >
            {isLoading ? (
              <ActivitySkeleton />
            ) : (
              <>
                <SystemValidationTimeline settingData={settings} />

                {isNotEmptyArray(activities) &&
                  activities?.map((activity, index) => (
                    <Timeline.Item
                      key={index}
                      bullet={<IconPointFilled color="blue" size={20} />}
                      title={
                        <Text size="caption_m" fw={400}>
                          {dayjs(activity?.created_at).format('MMMM D, YYYY')}
                        </Text>
                      }
                    >
                      <Paper
                        withBorder
                        p="sm"
                        style={{
                          borderBottomLeftRadius: 14,
                          borderBottomRightRadius: 14,
                          borderTopRightRadius: 14,
                          borderTopLeftRadius: 0,
                        }}
                        shadow="none"
                      >
                        <Group
                          gap={'xs'}
                          onClick={() => {
                            navigate(
                              `/auth/user/profile?id=${activity?.profile_id}`,
                            );
                          }}
                          className="cursor-pointer"
                        >
                          <ProfileAvatar
                            size={24}
                            src={activity?.profile_image}
                            alt={prettyJoin(
                              activity?.first_name,

                              activity?.last_name,
                            )}
                            name={prettyJoin(
                              activity?.first_name,
                              activity?.middle_name,
                              activity?.last_name,
                            )}
                            userId={activity?.id}
                            textProps={{
                              size: 'caption_m',
                              c: 'gray',
                              fw: 400,
                            }}
                            disabled
                          />
                        </Group>
                        <Stack align="flex-start" gap={rem(4)}>
                          {activity?.summary && (
                            <Text size="caption_l" fw={400}>
                              {activity?.summary}
                            </Text>
                          )}
                          {activity?.additional_info && (
                            <Text
                              size="xs"
                              fw={300}
                              c="dimmed"
                              truncate
                              w="100%"
                              miw={0}
                              lineClamp={4}
                              style={{
                                whiteSpace: 'normal',
                                wordBreak: 'break-word',
                                overflowWrap: 'break-word',
                              }}
                            >
                              {activity?.additional_info}
                            </Text>
                          )}
                          {activity?.action &&
                            Object.entries(activity?.action)?.length > 0 && (
                              <Button
                                variant="default"
                                bg={'white'}
                                size="xs"
                                radius={'md'}
                                leftSection={
                                  <IconFlag size={16} color="gray" />
                                }
                                fw={500}
                                fz={'caption_m'}
                                style={{
                                  border:
                                    '1px solid var(--mantine-color-gray-2)',
                                }}
                                onClick={() =>
                                  modals.open({
                                    modalId: 'activity-timeline-details',
                                    size: rem(570),
                                    children: (
                                      <ActivityTimelineDetailsModal
                                        data={activity}
                                      />
                                    ),
                                    centered: true,
                                    withCloseButton: false,
                                  })
                                }
                              >
                                {activity?.action?.label}
                              </Button>
                            )}
                        </Stack>
                      </Paper>
                    </Timeline.Item>
                  ))}
              </>
            )}
          </Timeline>
        </ScrollAreaAutosize>
        {(isFetching || isFetchingNextPage || status === 'pending') && (
          <Flex direction="row" justify="center" align="center" mt={rem(16)}>
            <Loader size="sm" />
          </Flex>
        )}
      </Stack>
    </>
  );
}
