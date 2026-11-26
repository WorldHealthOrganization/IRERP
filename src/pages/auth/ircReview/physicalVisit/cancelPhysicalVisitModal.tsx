import {
  physicalVisitFormSchema,
  TPhysicalVisitForm,
} from '@/validations/physicalVisit.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { ircQueryOption } from '@hooks/useIrc';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Card,
  Grid,
  Group,
  rem,
  Stack,
  Text,
  Textarea,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconX } from '@tabler/icons-react';
import { clearObject } from '@utils/objectUtils';
import { UploadResponse } from '@utils/uploadFile';
import dayjs from 'dayjs';
import { useEffect } from 'react';
import { ZodType } from 'zod';

function PhysicalVisitFields({
  form,
  ircAction,
}: PropsWithForm<TPhysicalVisitForm>) {
  const { t } = useTranslation();

  useEffect(() => {
    form.setFieldValue('irc_status', ircAction as string);
  }, [ircAction]);
  return (
    <Card py={'lg'} px={'xs'} radius={'md'} bg={'white'}>
      <Stack gap={rem(3)}>
        <Group justify="space-between">
          <Text size={'body_m'} fw={500}>
            <Translation tkey="cancelModal.title" />
          </Text>
          <ActionIcon
            variant="default"
            bg={'gray.1'}
            size={'sm'}
            onClick={() => modals.close('cancel-visit')}
          >
            <IconX size={16} color="gray" />
          </ActionIcon>
        </Group>
        <Text fw={400} size="caption_l" c={'dimmed'} mb={'lg'}>
          <Translation tkey="cancelModal.desc" />
        </Text>

        {/* <FormElements
          label={
            <Text fw={500} size="caption_l">
              <Translation tkey="cancelModal.notes.label" />
            </Text>
          }
          type="textarea"
          id="description"
          rows={6}
          placeholder={t('cancelModal.notes.placeholder')}
          mb={'md'}
          {...form.getInputProps('description')}
        /> */}
        <Textarea
          label={
            <Text fw={500} size="caption_l">
              <Translation tkey="cancelModal.notes.label" />
            </Text>
          }
          id="description"
          rows={6}
          placeholder={t('cancelModal.notes.placeholder')}
          mb="md"
          autosize={false}
          styles={{
            input: {
              height: '120px',
              overflow: 'auto',
            },
          }}
          {...form.getInputProps('description')}
          resize="vertical"
        />

        <FormElements
          id="images"
          type="file"
          uploadPlaceholder="IMAGE, PDF."
          DropzoneProps={{
            multiple: true,
            maxFiles: 5,
            accept: ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'],
          }}
          placeholderProps={{
            height: 100,
            width: 100,
          }}
          buttonContent={'Attach Documents'}
          {...form.getInputProps('images')}
          mb={rem(26)}
        />

        <Grid>
          <Grid.Col span={6}>
            <Button
              w="100%"
              size="sm"
              fw={500}
              fs={'caption_l'}
              variant="default"
              type="button"
              onClick={() => modals.close('cancel-visit')}
            >
              <Translation tkey="cancelModal.button.back" />
            </Button>
          </Grid.Col>
          <Grid.Col span={6}>
            <Button size="sm" fs={'caption_l'} fw={500} type="submit" w="100%">
              <Translation tkey="cancelModal.button.confirm" />
            </Button>
          </Grid.Col>
        </Grid>
      </Stack>
    </Card>
  );
}
const CancelPhysicalVisit = withForm<TPhysicalVisitForm>({
  url: '/physical-visits/cancel',
  mode: 'controlled',
  initialValues: {
    images: { title: '', id: '', file: '' },
    irc_status: 'cancelled',
    description: '',
    scheduled_date: new Date(),
  },
  validationSchema:
    physicalVisitFormSchema as unknown as ZodType<TPhysicalVisitForm>,
  submitButton: {
    custom: true,
  },
  transformData(data, { params }) {
    const physicalVisitData = {
      ...data,
      irc: params.id,
      status: data.irc_status,
      scheduled_date: dayjs(data.scheduled_date).format('YYYY-MM-DD'),

      files: Array.isArray(data.images)
        ? (data.images as UploadResponse[]).map((item) => item.id)
        : data.images?.id
          ? [data.images.id]
          : [],
    };
    return clearObject(physicalVisitData);
  },

  postSubmissionOptions: {
    onSuccess: (data, { params }) => {
      const queriesToInvalidate = [
        [`physical-visits/logs/`, `irc=${data?.data?.irc}&limit=all`],
        [`/physical-visits/`],
        ['/irc/activity-timelines/'],
        [`/irc/${params.id}/system-validation/`],
      ];

      queryClient.refetchQueries({
        queryKey: ircQueryOption(params?.id as ID).queryKey,
      });

      queriesToInvalidate.forEach((queryKey) => {
        queryClient.invalidateQueries({ queryKey });
      });

      modals.close('cancel-visit');
    },
  },
})({ Component: PhysicalVisitFields });
export default CancelPhysicalVisit;
