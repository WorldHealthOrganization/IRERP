import { TActivityTimeline } from '@/validations/activityTimeline.validation';
import { TFollowUps } from '@/validations/followup.validation';
import MediaPreviewAction from '@components/MediaPreviewAction';
import ProtectedImage from '@components/ProtectedImage';
import Translation from '@components/Translation';
import { getVideoMimeType } from '@components/Form/FileInput/utils/checkFileType';
import { usePlatformSettings } from '@hooks/useAppSettings';
import downloadAuthFile from '@libs/downloadAuthFile';
import {
  ActionIcon,
  Button,
  Card,
  Flex,
  Group,
  ScrollAreaAutosize,
  Stack,
  Text,
  rem,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconFileDescription, IconX } from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import FollowUpOldNewValue from '../../followupOldNewValue';
import FollowUpReviewComment from '../../FollowUpReviewComment';

const ActivityTimelineDetailsModal = ({
  data,
}: {
  data: TActivityTimeline<TFollowUps>;
}) => {
  const imageMimes = [
    'png',
    'gif',
    'jpeg',
    'svg+xml',
    'webp',
    'avif',
    'heic',
    'heif',
    'jpg',
  ];
  const settings = usePlatformSettings();

  return (
    <Card p="xs" radius="md" bg="white" data-testid="timeline-modal">
      <Stack gap={0} mb={rem(8)}>
        <Group justify="space-between">
          <Text size="body_l" fw={500} data-testid="timeline-summary">
            {data?.summary || (
              <Translation tkey="activityTimelineDetail.title" />
            )}
          </Text>
          <ActionIcon
            variant="default"
            bg="gray.1"
            size="sm"
            onClick={() => modals.close('activity-timeline-details')}
            data-testid="close-modal"
          >
            <IconX size={16} color="gray" />
          </ActionIcon>
        </Group>
        <Text
          size="body_s"
          fw={400}
          c="gray"
          data-testid="timeline-description"
          miw={0}
          w="100%"
          truncate
          lineClamp={4}
          style={{
            whiteSpace: 'normal',
            wordBreak: 'break-word',
            overflowWrap: 'break-word',
          }}
        >
          {data?.additional_info || (
            <Translation
              tkey="activityTimelineDetail.description"
              options={{
                IRC: settings.settings?.erc_name
                  ? settings.settings?.erc_name
                  : 'IRC',
              }}
            />
          )}
        </Text>
      </Stack>
      <ScrollAreaAutosize mah="70dvh" scrollbars="y" offsetScrollbars>
        <Stack gap={rem(3)}>
          {data?.action?.type === 'comment' && (
            <Card
              bg="gray.1"
              radius="xxl"
              p={rem(16)}
              data-testid="comment-card"
            >
              <Text
                size="caption_l"
                fw={400}
                c="gray"
                mb="sm"
                dangerouslySetInnerHTML={{
                  __html: (data?.action?.data as string)?.replace(
                    /\n/g,
                    '<br />',
                  ),
                }}
              />
              <Flex
                direction="row"
                gap="xs"
                mb="lg"
                wrap="wrap"
                data-testid="files-container"
              >
                {Array.isArray(data?.action?.files) &&
                  data?.action?.files.length > 0 &&
                  data?.action?.files.map((element, index) => (
                    <Card
                      key={index}
                      radius="md"
                      pos="relative"
                      data-testid={`file-card-${index}`}
                    >
                      <Card.Section>
                        {element.file &&
                        (['mp4', 'webm', 'mov'].includes(
                          element.file.split('.').pop() as string,
                        ) ||
                          imageMimes.includes(
                            element.file.split('.').pop() as string,
                          )) ? (
                          <MediaPreviewAction
                            src={element.file}
                            fileName={element.title}
                          >
                            {['mp4', 'webm', 'mov'].includes(
                              element.file.split('.').pop() as string,
                            ) ? (
                              <ProtectedImage
                                type="video"
                                controls
                                height={100}
                                width={100}
                                className="object-cover"
                                src={element.file}
                                accept={getVideoMimeType(element.file)}
                              />
                            ) : (
                              <ProtectedImage
                                src={element.file}
                                alt={element.title}
                                height={100}
                                width={100}
                              />
                            )}
                          </MediaPreviewAction>
                        ) : (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              c="black"
                              color="gray.3"
                              radius={8}
                              fz="caption_l"
                              fw={500}
                              component="a"
                              leftSection={
                                <IconFileDescription size={22} color="blue" />
                              }
                              onClick={() =>
                                downloadAuthFile(element?.file as string)
                              }
                              data-testid={`file-button-${element?.title?.replace(/\s+/g, '-').toLowerCase()}`}
                            >
                              {element?.title}
                            </Button>
                          </>
                        )}
                      </Card.Section>
                    </Card>
                  ))}
              </Flex>
            </Card>
          )}

          {data?.action?.type === 'followup' &&
            data?.action?.data.length > 0 &&
            (data?.action?.data as TFollowUps[])?.map((activity, index) => {
              return (
                <Card
                  bg="gray.1"
                  radius="xxl"
                  p={rem(16)}
                  key={index}
                  data-testid="followup-container"
                >
                  <Flex
                    flex={1}
                    gap={rem(2)}
                    miw={0}
                    direction="column"
                    wrap="wrap"
                  >
                    <Text
                      size="caption_l"
                      fw={500}
                      c="gray"
                      miw={0}
                      w="100%"
                      truncate
                      lineClamp={4}
                      style={{
                        whiteSpace: 'normal',
                        wordBreak: 'break-word',
                        overflowWrap: 'break-word',
                      }}
                    >
                      {activity?.is_section
                        ? normalizeSnakeCase(activity?.section as string)
                        : normalizeSnakeCase(
                            activity?.fields?.[0]?.field_title as string,
                          )}
                    </Text>
                    {activity?.content && (
                      <>
                        <FollowUpReviewComment
                          content={activity?.content}
                          role="super_admin"
                        />
                      </>
                    )}

                    {activity?.irc_feedback && (
                      <>
                        <FollowUpReviewComment
                          content={activity?.irc_feedback}
                          role="irc_admin"
                        />
                      </>
                    )}
                    {activity?.status === 'fixed' && (
                      <FollowUpOldNewValue item={activity} />
                    )}
                  </Flex>
                </Card>
              );
            })}
        </Stack>
      </ScrollAreaAutosize>
    </Card>
  );
};

export default ActivityTimelineDetailsModal;
