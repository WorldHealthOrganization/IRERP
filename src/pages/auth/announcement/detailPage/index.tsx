import { IResponse } from '@/interface/api.interface';
import { SUPERADMIN_ANNOUNCEMENT_ROUTE } from '@/route-names';
import {
  TAnnouncement,
  TRelatedFiles,
} from '@/validations/announcement.validation';
import ProfileAvatar from '@components/profile/viewProfile';
import ProtectedImage from '@components/ProtectedImage';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import downloadAuthFile from '@libs/downloadAuthFile';
import queryClient from '@libs/queryClient';
import {
  Badge,
  Box,
  Button,
  Container,
  Divider,
  em,
  Flex,
  Group,
  Menu,
  Paper,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import {
  IconArrowLeft,
  IconCalendar,
  IconDots,
  IconEdit,
  IconFileInvoice,
  IconTrash,
} from '@tabler/icons-react';
import { useRolePermission } from '@utils/rolePermissions';
import dayjs from 'dayjs';
import { useNavigate, useParams } from 'react-router-dom';
import { DeleteAnnouncementModal } from '../components/deleteModal';
import DetailSkeletonLoader from '../components/detailSkeletonLoader';

const DetailPage = () => {
  const { checkPermission } = useRolePermission();
  const { id } = useParams<{ id: string }>();

  const announcementData = useFetch<'get', IResponse<TAnnouncement>>(
    `/announcements/${id}`,
    'get',
  );

  const deleteWorkingStatus = useFetch<'delete', TAnnouncement>(
    '/announcements/',
    'delete',
    {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ['/announcements/'],
        });
        navigate('/auth/news-announcements');
        notifications.show({
          color: 'green',
          title: 'Success!',
          message: 'Announcement deleted',
        });
      },
    },
  );

  const relatedFiles = announcementData?.data?.data?.related_files ?? [];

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

  const navigate = useNavigate();
  const theme = useMantineTheme();

  return (
    <Container size="xxxl">
      <Paper bg="white" radius="lg" p="md">
        <Stack gap={24} data-testid="skeleton-loader">
          {announcementData.isFetching ? (
            <DetailSkeletonLoader />
          ) : !announcementData.data?.data ? (
            <Text c="dimmed" ta="center">
              The announcement you're looking for doesn't exist or has been
              removed.
            </Text>
          ) : (
            <>
              {/*  head section start  */}
              <Flex justify="space-between">
                <Button
                  fz="h6"
                  fw={600}
                  leftSection={<IconArrowLeft color="gray" />}
                  variant="transparent"
                  onClick={() => navigate(SUPERADMIN_ANNOUNCEMENT_ROUTE)}
                >
                  {announcementData?.data?.data?.title}
                </Button>
                {checkPermission(['super_admin']) && (
                  <Menu position="bottom-end">
                    <Menu.Target>
                      <Button
                        variant="default"
                        size="sm"
                        radius={'lg'}
                        fw={400}
                        fs={'caption_l'}
                        px="xs"
                      >
                        <IconDots size={16} />
                      </Button>
                    </Menu.Target>

                    <Menu.Dropdown>
                      <Menu.Item
                        disabled={
                          announcementData.data.data.status === 'archived'
                            ? true
                            : false
                        }
                        leftSection={
                          <>
                            <IconEdit size={20} strokeWidth={2} color="gray" />
                          </>
                        }
                        onClick={() => {
                          navigate(
                            `/auth/news-announcements/${id}/announcement-form`,
                          );
                        }}
                      >
                        <Translation tkey="announcement.editAnnouncement" />
                      </Menu.Item>
                      <Menu.Item
                        leftSection={
                          <IconTrash size={20} strokeWidth={2} color="gray" />
                        }
                        onClick={() =>
                          modals.open({
                            modalId: 'deleteAnnouncementModal',
                            centered: true,
                            withCloseButton: false,
                            children: (
                              <DeleteAnnouncementModal
                                onConfirm={() => {
                                  deleteWorkingStatus.mutate({ id });
                                  modals.close('deleteAnnouncementModal');
                                }}
                              />
                            ),
                          })
                        }
                      >
                        <Translation tkey="announcement.deleteAnnouncement" />
                      </Menu.Item>
                    </Menu.Dropdown>
                  </Menu>
                )}
              </Flex>
              {/*  head section end  */}

              <Flex justify={'center'}>
                <Box w={rem(768)} px={rem(16)}>
                  <Stack gap={rem(16)}>
                    {/*  detail section start  */}
                    <Group justify="flex-start" gap={rem(16)}>
                      {/* <Group
                        gap={rem(8)}
                        align="center"
                        onClick={() => {
                          navigate(
                            `/auth/user/profile?id=${announcementData.data?.data?.profile_id}`,
                          );
                        }}
                        className="cursor-pointer"
                      >
                        <Avatar
                          size={'sm'}
                          name={announcementData?.data?.data?.created_by}
                          src={announcementData.data?.data.profile_photo}
                        />
                        <Text fz={'caption_l'} fw={400}>
                          {announcementData?.data?.data?.created_by}
                        </Text>
                      </Group> */}
                      <ProfileAvatar
                        src={announcementData.data?.data.profile_photo}
                        alt={`${announcementData?.data?.data?.created_by}`}
                        radius="full"
                        userId={announcementData.data?.data?.profile_id as ID}
                        size={em(40)}
                        name={announcementData?.data?.data?.created_by}
                        mode="redirect"
                      />
                      <Text size="6px">○</Text>
                      <Group gap={0} fz={'caption_l'} fw={500} c={'dimmed'}>
                        <IconCalendar size={'16px'} />
                        <Text size="md">
                          {announcementData?.data?.data?.created_at
                            ? dayjs(
                                announcementData?.data?.data?.created_at,
                              ).format('YYYY/MM/DD')
                            : ' - '}
                        </Text>
                      </Group>
                      {announcementData?.data?.data?.announcement_type && (
                        <>
                          <Text size="6px">○</Text>
                          <Badge
                            radius="xs"
                            color="gray.1"
                            c={'gray.7'}
                            px={rem(4)}
                            fw={400}
                            style={{ textTransform: 'capitalize' }}
                          >
                            {announcementData?.data?.data?.announcement_type}
                          </Badge>
                        </>
                      )}
                    </Group>
                    <Divider />
                    {/*  detail section end  */}

                    {/*  content section start  */}
                    <Box
                      fz="body_m"
                      fw={400}
                      c="dimmed"
                      className=" "
                      dangerouslySetInnerHTML={{
                        __html: announcementData?.data?.data?.content || '',
                      }}
                    />

                    {/*  content section end */}

                    {/*  related files section start */}
                    {Array.isArray(relatedFiles) && relatedFiles.length > 0 && (
                      <>
                        {/*  Display Images  */}
                        {images.length > 0 && (
                          <Flex gap={16} wrap="wrap">
                            {images.map((image) => (
                              <Box
                                key={image.id}
                                style={{
                                  cursor: 'pointer',
                                  display: 'inline-block',
                                }}
                                onClick={() => downloadAuthFile(image.file)}
                              >
                                <ProtectedImage
                                  type="image"
                                  src={image.file}
                                  radius={'md'}
                                  w={rem(200)}
                                  h={rem(200)}
                                />
                              </Box>
                            ))}
                          </Flex>
                        )}

                        {/*  Display Other Files  */}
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
                                onClick={() => downloadAuthFile(file.file)}
                              >
                                {file.title}
                              </Badge>
                            ))}
                          </Stack>
                        )}
                      </>
                    )}
                    {/* related files section end  */}
                  </Stack>
                </Box>
              </Flex>
            </>
          )}
        </Stack>
      </Paper>
    </Container>
  );
};

export default DetailPage;
