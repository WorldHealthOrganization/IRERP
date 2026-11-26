import {
  IListReponse,
  IResponse,
  IResponseError,
} from '@/interface/api.interface';
import {
  announcementSchema,
  TAnnouncement,
  TAnnouncementType,
} from '@/validations/announcement.validation';

import FormElements from '@components/Form/Elements';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useFetch from '@hooks/useFetch';

import { useAuthLayout } from '@/layouts/auth/auth.layout';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import queryClient from '@libs/queryClient';
import {
  Container,
  Divider,
  Flex,
  Paper,
  Radio,
  rem,
  Stack,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import toastError from '@utils/toastError';
import { UploadResponse } from '@utils/uploadFile';
import dayjs from 'dayjs';
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import FormHeader from './header';

function Announcement({ form }: PropsWithForm<TAnnouncement>) {
  const { id } = useParams<{ id: string }>();

  const announcementData = useFetch<'get', IResponse<TAnnouncement>>(
    `/announcements/${id}`,
    'get',
  );

  const announcementType = useFetch<'get', IListReponse<TAnnouncementType>>(
    '/announcement-types/',
    'get',
  );

  const announcements = announcementData?.data?.data;

  const announcementTypeData = announcementType?.data?.data.results;

  useAuthLayout((appshellOption) => {
    if (appshellOption.navbar) {
      appshellOption.navbar.width = 0;
    }
  });

  useEffect(() => {
    if (announcements) {
      const announcementType = announcementTypeData?.find(
        (type) => type.name === announcements?.announcement_type,
      );

      if (announcementType) {
        form.setFieldValue('announcement_type', String(announcementType.id));
      } else if (!form.values.announcement_type) {
        form.setFieldValue('announcement_type', '');
      }
    }
  }, [announcements, announcementTypeData]);
  useEffect(() => {
    if (announcements) {
      form.setValues({
        title: announcements.title,
        visibility: announcements.visibility,
        created_at: dayjs(announcements?.created_at).toDate() || '',
        updated_at: dayjs(announcements?.updated_at).toDate() || '',
        start_date: announcements?.start_date
          ? dayjs(announcements?.start_date).toDate()
          : undefined,
        end_date: announcements?.end_date
          ? dayjs(announcements?.end_date).toDate()
          : undefined,
        content: announcements?.content,
        related_files: announcements?.related_files || [],
        notify_irc_admin: announcements?.notify_irc_admin,
      });
      form.resetDirty();
    }
  }, [announcements, announcementTypeData]);

  const handleDiscard = () => {
    form.reset();
  };

  const announcementOptions =
    announcementType.data?.data?.results?.map((announcement) => ({
      label: announcement?.name as string,
      value: String(announcement?.id),
    })) || [];
  const { settings } = usePlatformSettings();
  return (
    <>
      <FormHeader discard={handleDiscard} />
      <Container size={'sm'}>
        <Paper p={rem(30)} radius="md">
          <FormElements<'select'>
            type="select"
            id="announcement_type"
            placeholder="Select Announcement Type"
            label={
              <Translation tkey="announcement.addAnnouncement.formData.announcementType" />
            }
            data={announcementOptions}
            {...form.getInputProps('announcement_type')}
            allowDeselect={false}
          />
          <Stack py={rem(30)}>
            <FormElements<'radiogroup'>
              id="visibility"
              type="radiogroup"
              label={
                <Translation tkey="announcement.addAnnouncement.formData.visibility.title" />
              }
              color="blue"
              {...form.getInputProps('visibility')}
            >
              <Flex gap={rem(30)}>
                <Radio
                  variant="outline"
                  color="blue"
                  size="sm"
                  value="public"
                  label={
                    <Translation tkey="announcement.addAnnouncement.formData.visibility.public" />
                  }
                />
                <Radio
                  size="sm"
                  color="blue"
                  value="member"
                  label={
                    <Translation
                      tkey="announcement.addAnnouncement.formData.visibility.member"
                      options={{
                        IRC: settings?.erc_name,
                      }}
                    />
                  }
                  variant="outline"
                />
                <Radio
                  variant="outline"
                  color="blue"
                  value="admin"
                  label={
                    <Translation tkey="announcement.addAnnouncement.formData.visibility.admin" />
                  }
                  size="sm"
                />
              </Flex>
            </FormElements>
          </Stack>

          <FormElements
            id="title"
            type="text"
            placeholder="Write your title here..."
            label={
              <Translation tkey="announcement.addAnnouncement.formData.title" />
            }
            {...form.getInputProps('title')}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
              const trimmedValue = event.target.value.replace(/^\s+/, '');
              form.setFieldValue('title', trimmedValue);
            }}
          />
          <Flex gap={rem(15)} py={rem(30)}>
            <FormElements<'date-picker'>
              id="start_date"
              type="date-picker"
              placeholder={dayjs().format('MMM DD, YYYY')}
              mb={'xs'}
              label={
                <Translation tkey="announcement.addAnnouncement.formData.startDate" />
              }
              {...form.getInputProps('start_date')}
              clearable
            />

            <FormElements<'date-picker'>
              id="end_date"
              type="date-picker"
              placeholder={dayjs().format('MMM DD, YYYY')}
              mb={'xs'}
              minDate={
                form.values.start_date
                  ? new Date(
                      new Date(form.values.start_date).setDate(
                        new Date(form.values.start_date).getDate() + 1,
                      ),
                    )
                  : new Date(new Date().setDate(new Date().getDate() + 1))
              }
              label={
                <Translation tkey="announcement.addAnnouncement.formData.endDate" />
              }
              {...form.getInputProps('end_date')}
              disabled={!form.values.start_date}
              clearable
            />
          </Flex>

          <Stack gap={0}>
            <Stack gap={8} mb={rem(32)}>
              <FormElements
                label={
                  <Translation tkey="announcement.addAnnouncement.formData.description" />
                }
                type="rich-text"
                withToolbar={true}
                id="content"
                maxHeight={'40vh'}
                placeholder="Write content..."
                {...form.getInputProps('content')}
              />
            </Stack>

            <FormElements
              id="related_files"
              type="file"
              uploadPlaceholder="IMAGE, PDF, DOCX."
              DropzoneProps={{
                multiple: true,
                accept: {
                  'image/*': [...___ACCEPTED_IMAGE_EXTENSIONS__],
                  'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                  'application/msword': ___ACCEPTED_WORD_FILE_EXTENSIONS__,
                },
              }}
              placeholderProps={{
                height: 100,
                width: 100,
              }}
              buttonContent={'Upload Attachments'}
              {...form.getInputProps('related_files')}
              mb={rem(26)}
            />
          </Stack>
          <Divider py={rem(8)} />
          <FormElements
            id="notify_irc_admin"
            type="switch"
            label={
              <Translation
                tkey="announcement.addAnnouncement.formData.switchText"
                options={{
                  IRC: settings?.erc_name,
                }}
              />
            }
            {...form.getInputProps('notify_irc_admin', { type: 'checkbox' })}
          />
        </Paper>
      </Container>
    </>
  );
}

const AnnouncementForm = withForm<TAnnouncement>({
  url: '/announcements',
  mode: 'controlled',
  initialValues: {
    announcement_type: '',
    title: '',
    content: '',
    visibility: '',
    start_date: undefined,
    end_date: undefined,
  },
  transformEditData(data) {
    const announcement = {
      created_at: dayjs(data.created_at).toDate(),
      updated_at: dayjs(data.updated_at).toDate(),
      start_date: data.start_date ? dayjs(data.start_date).toDate() : undefined,
      end_date: data.end_date ? dayjs(data.end_date).toDate() : undefined,
      related_files: data.related_files || [],
      title: data.title,
      visibility: data.visibility,
      notify_irc_admin: data.notify_irc_admin,
      content: data.content,
    };
    return announcement;
  },

  transformData(data) {
    const announcement = {
      ...data,
      announcement_type:
        data.announcement_type === '' || data.announcement_type === null
          ? null
          : data.announcement_type,
      start_date: data.start_date
        ? dayjs(data.start_date).format('YYYY-MM-DD')
        : null,
      end_date: data.end_date
        ? dayjs(data.end_date).format('YYYY-MM-DD')
        : null,
      related_files: Array.isArray(data.related_files)
        ? (data.related_files as UploadResponse[]).map((item) => item.id)
        : data.related_files
          ? [(data.related_files as UploadResponse).id]
          : [],
    };
    return announcement;
  },
  validationSchema: announcementSchema,
  submitButton: {
    custom: true,
  },
  postSubmissionOptions: {
    onSuccess: (_, { navigate }) => {
      queryClient.refetchQueries({ queryKey: ['/announcements'] });
      queryClient.invalidateQueries({ queryKey: ['/announcements'] });
      notifications.show({
        color: 'green',
        title: 'Success!',
        message: 'Added Announcement',
      });

      navigate('/auth/news-announcements/');
    },
    onError: (error) => {
      if (!error?.error) return;
      toastError(error.error as IResponseError);
    },
  },
})({ Component: Announcement });

export function AnouncementEditForm() {
  const { id } = useParams();
  return <AnnouncementForm mode="edit" id={id} submitMethod="patch" />;
}

export default AnnouncementForm;
