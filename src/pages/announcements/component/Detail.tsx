import { IListReponse } from '@/interface/api.interface';
import {
  TAnnouncement,
  TRelatedFiles,
} from '@/validations/announcement.validation';
import useFetch from '@hooks/useFetch';
import downloadAuthFile from '@libs/downloadAuthFile';
import {
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  Flex,
  Group,
  Image,
  Paper,
  rem,
  Stack,
  Text,
  ThemeIcon,
  useMantineTheme,
} from '@mantine/core';
import DetailSkeletonLoader from '@pages/auth/announcement/components/detailSkeletonLoader';
import {
  IconArrowLeft,
  IconCalendar,
  IconFileInvoice,
} from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useNavigate, useParams } from 'react-router-dom';
import PopupWrapper from './ImagePreviewGallery';

const Detail = () => {
  const { id } = useParams<{ id: string }>();
  const theme = useMantineTheme();
  const navigate = useNavigate();
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;
  const announcementData = useFetch<'get', IListReponse<TAnnouncement>>(
    `/announcements/public/?id=${id}`,
    'get',
  );
  const publicData = announcementData?.data?.data?.results[0];
  const createdAt = publicData?.created_at;
  const relatedFiles = publicData?.related_files ?? [];

  // Define image extensions
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'];

  // Filter images and non-image files
  const images = Array.isArray(relatedFiles)
    ? relatedFiles.filter((file: TRelatedFiles) =>
        imageExtensions.some((ext) => file.file.toLowerCase().endsWith(ext)),
      )
    : [];

  const otherFiles = Array.isArray(relatedFiles)
    ? relatedFiles.filter((file: TRelatedFiles) => !images.includes(file))
    : [];
  return (
    <Paper bg="white" radius="lg" p={rem(24)}>
      {announcementData.isFetching ? (
        <DetailSkeletonLoader />
      ) : (
        <>
          <Stack gap={24}>
            <Flex justify="space-between">
              <Button
                fz="h6"
                fw={600}
                leftSection={<IconArrowLeft color="gray" />}
                variant="transparent"
                onClick={() => navigate('/news-announcements')}
              >
                {publicData?.title || ''}
              </Button>
            </Flex>
            <Flex justify={'center'}>
              <Box
                w={{ base: '100%', sm: rem(768) }}
                px={{ base: 0, sm: rem(16) }}
              >
                <Stack gap={rem(16)}>
                  <Group justify="flex-start" gap={rem(16)}>
                    <Group gap={rem(8)} align="center">
                      <Avatar
                        size={'sm'}
                        src={publicData?.profile_photo}
                        name={publicData?.created_by}
                      />
                      <Text fz={'caption_l'} fw={400}>
                        {publicData?.created_by}
                      </Text>
                    </Group>
                    <Text size="4px">○</Text>
                    <Group gap={rem(2)} align="center">
                      <ThemeIcon c="dimmed" variant="transparent">
                        <IconCalendar size={20} />
                      </ThemeIcon>
                      <Text fz="caption_l" fw={500} c="dimmed">
                        {createdAt
                          ? dayjs(createdAt).format(dateFormat)
                          : 'N/A'}
                      </Text>
                    </Group>
                    <Text size="4px">○</Text>
                    {publicData?.announcement_type && (
                      <Badge
                        radius="xs"
                        color="gray.2"
                        c={'gray.7'}
                        px={rem(4)}
                      >
                        {publicData?.announcement_type}
                      </Badge>
                    )}
                  </Group>
                  <Divider />

                  <Box
                    fz="body_m"
                    fw={400}
                    c="dimmed"
                    className=" "
                    dangerouslySetInnerHTML={{
                      __html: publicData?.content || '',
                    }}
                  />

                  {Array.isArray(relatedFiles) && relatedFiles.length > 0 && (
                    <>
                      {images.length > 0 && (
                        <Flex gap={16} wrap="wrap">
                          {images.map((image) => (
                            <PopupWrapper
                              key={image.id}
                              contentSrc={image.file}
                              fileName={image.title}
                            >
                              <Image
                                key={image.id}
                                src={image.file}
                                radius={'md'}
                                w={rem(200)}
                                h={rem(200)}
                              />
                            </PopupWrapper>
                          ))}
                        </Flex>
                      )}

                      {otherFiles.length > 0 && (
                        <Stack gap={8}>
                          {otherFiles.map((file: TRelatedFiles) => (
                            <Badge
                              variant="outline"
                              key={file.id}
                              color="gray"
                              bg={'white'}
                              radius={'xl'}
                              h={rem(36)}
                              w={rem(203)}
                              leftSection={
                                <IconFileInvoice size={20} color="blue" />
                              }
                              style={{
                                cursor: 'pointer',
                                borderColor: theme.colors.gray[2],
                                borderWidth: '1px',
                              }}
                              fz={'caption_l'}
                              fw={500}
                              c={'black'}
                              tt={'none'}
                              onClick={() =>
                                downloadAuthFile(
                                  file.file,
                                  'preview',
                                  file.title,
                                )
                              }
                            >
                              {file.title || 'Preview File'}
                            </Badge>
                          ))}
                        </Stack>
                      )}
                    </>
                  )}
                </Stack>
              </Box>
            </Flex>
          </Stack>
        </>
      )}
    </Paper>
  );
};

export default Detail;
