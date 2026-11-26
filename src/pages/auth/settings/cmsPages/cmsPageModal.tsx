import { IResponse } from '@/interface/api.interface';
import { cmsPageSchema, TCmsPage } from '@/validations/cmsPage.validation';
import FormElements from '@components/Form/Elements';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import { Button, Divider, Group, rem, Stack, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconDeviceFloppy } from '@tabler/icons-react';
import { clearObject } from '@utils/objectUtils';
import toastError from '@utils/toastError';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Sidebar from '../platformConfig/components/Sidebar';

interface cmsPageProps {
  editMode?: string;
}

function CmsPageModal({ form }: PropsWithForm<TCmsPage> & cmsPageProps) {
  const { type } = useParams();
  const cmsData = useFetch<'get', IResponse<TCmsPage>>(
    `/cms-pages/?page_type=${type}`,
    'get',
    {},
  );
  // @ts-expect-error fix later
  const data = cmsData?.data?.data?.results[0];
  const [currentContent, setCurrentContent] = useState('');

  useEffect(() => {
    setCurrentContent(data?.content ?? '');
    // @ts-expect-error fix later
    if (cmsData?.data?.data?.results[0]) {
      form.setValues({
        content: data.content,
      });
    } else {
      form.setValues({
        title: type === 'privacy_policy' ? 'Privacy Policy' : 'Terms of Use',
        page_type: type,
        content: '',
      });
    }
  }, [data]);

  const handleDiscard = () => {
    form.setFieldValue('content', currentContent);
  };
  if (data) {
    return (
      <>
        <Stack gap={0} data-testid="cms-page-header">
          <Title order={6} fw={500} data-testid="page-title">
            {data?.title === 'Terms of Use'
              ? 'Our Terms of Service'
              : data?.title}
          </Title>

          <Text size="caption_m" fw={400} c="gray" data-testid="last-updated">
            Last updated by {data?.created_by_name ?? 'Unknown'} on{' '}
            {dayjs(data?.updated_at).format('MMM DD, YYYY')}
          </Text>
        </Stack>
        <Divider my={rem(16)} data-testid="header-divider" />
        <FormElements
          label="Content"
          id="content"
          type="rich-text"
          maxHeight="calc(100vh - 24rem)"
          data-testid="content-editor"
          placeholder="Enter the content here..."
          {...form.getInputProps('content')}
        />
        <Divider data-testid="footer-divider" />
        <Group gap={rem(8)} data-testid="action-buttons">
          <Button
            variant="light"
            c={'black'}
            onClick={handleDiscard}
            fz="body_s"
            data-testid="discard-button"
          >
            Discard Changes
          </Button>
          <Button
            type="submit"
            leftSection={<IconDeviceFloppy />}
            disabled={form.values.content === currentContent}
            data-testid="save-button"
          >
            Save Changes
          </Button>
        </Group>
      </>
    );
  } else {
    return (
      <>
        <Stack gap={0} data-testid="cms-page-header">
          <Title order={6} fw={500} data-testid="page-title">
            {type === 'privacy_policy' ? 'Privacy Policy' : 'Terms of Use'}
          </Title>
        </Stack>
        <Divider my={rem(16)} data-testid="header-divider" />
        <FormElements
          label="Content"
          id="content"
          type="rich-text"
          maxHeight='maxHeight="calc(100vh - 24rem)'
          data-testid="content-editor"
          placeholder="Enter the content here..."
          {...form.getInputProps('content')}
        />
        <Divider data-testid="footer-divider" />
        <Group data-testid="action-buttons">
          <Button
            onClick={() => handleDiscard()}
            variant="light"
            data-testid="discard-button"
          >
            Discard
          </Button>
          <Button
            type="submit"
            leftSection={<IconDeviceFloppy />}
            data-testid="save-button"
          >
            Save Changes
          </Button>
        </Group>
      </>
    );
  }
}

const EnhancedPageModal = withForm<TCmsPage>({
  url: '/cms-pages/',
  mode: 'controlled',
  initialValues: {
    title: '',
    slug: '',
    page_type: '',
    content: '',
  },
  validationSchema: cmsPageSchema,
  submitButton: {
    custom: true,
  },
  transformData(data) {
    function generateSlug(pageName: string) {
      return pageName
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]+/g, '')
        .replace(/--+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');
    }
    const cmsPageData = {
      ...data,
      slug: generateSlug(data.title as string),
    };
    return clearObject(cmsPageData);
  },
  postSubmissionOptions: {
    onSuccess: (submittedData) => {
      queryClient.refetchQueries({
        queryKey: ['/cms-pages/?page_type=privacy_policy'],
      });
      queryClient.refetchQueries({
        queryKey: ['/cms-pages/?page_type=terms_and_conditions'],
      });

      notifications.show({
        color: 'green',
        title: 'Success',
        message: `${submittedData.data.title === 'Terms of Use' ? 'Our Terms of Service' : submittedData.data.title} successfully updated!`,
      });
    },
    onError: (error) => {
      if (!error?.error) return;
      toastError(error.error);
    },
  },
})({ Component: CmsPageModal });
export const EnhanaceEditPage = () => {
  const { type } = useParams();
  const cmsData = useFetch<'get', IResponse<TCmsPage>>(
    `/cms-pages/?page_type=${type}`,
    'get',
    {},
  );
  // @ts-expect-error fix later
  const data = cmsData?.data?.data?.results[0]?.id;
  return (
    <Sidebar data-testid="cms-page-container">
      {data ? (
        <EnhancedPageModal mode="edit" id={data} submitMethod="patch" />
      ) : (
        <EnhancedPageModal mode="create" submitMethod="post" />
      )}
    </Sidebar>
  );
};
export default EnhancedPageModal;
