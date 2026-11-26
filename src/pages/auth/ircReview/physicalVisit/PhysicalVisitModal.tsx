import {
  physicalVisitFormSchema,
  TPhysicalVisitForm,
} from '@/validations/physicalVisit.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { usePlatformSettings } from '@hooks/useAppSettings';
import { ircQueryOption } from '@hooks/useIrc';
import useTranslation from '@hooks/useTranslation';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Card,
  Group,
  rem,
  Stack,
  Text,
  Textarea,
  Tooltip,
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

  const { settings } = usePlatformSettings();
  return (
    <Card py={'lg'} px={'xs'} radius={'md'} bg={'white'}>
      <Stack gap={rem(3)}>
        <Group justify="space-between">
          <Text size={'body_m'} fw={500}>
            <Translation tkey="scheduleModal.title" />
          </Text>
          <ActionIcon
            variant="default"
            bg={'gray.1'}
            size={'sm'}
            onClick={() => modals.close('physical-visit')}
          >
            <IconX size={16} color="gray" />
          </ActionIcon>
        </Group>
        <Text fw={400} size="caption_l" c={'dimmed'} mb={'lg'}>
          <Translation
            tkey="scheduleModal.desc"
            options={{
              IRC: settings?.erc_name,
            }}
          />
        </Text>

        <FormElements
          label={t('scheduleModal.inputs.date.label')}
          type="date-picker"
          placeholder="MM/DD/YYYY"
          id="scheduled_date"
          mb="xs"
          style={{ width: '75%' }}
          minDate={new Date()}
          renderDay={(date) => {
            const day = date.getDate();

            const isSameDay = (d1: Date, d2: Date) =>
              d1.getDate() === d2.getDate() &&
              d1.getMonth() === d2.getMonth() &&
              d1.getFullYear() === d2.getFullYear();

            const today = new Date();
            const isPast = date < today && !isSameDay(date, today);

            return (
              <Tooltip
                label="A physical visit cannot be scheduled for a past date."
                disabled={!isPast}
                withArrow
                openDelay={200}
              >
                <Text
                  style={{
                    pointerEvents: 'auto',
                    opacity: isPast ? 0.4 : 1,
                  }}
                >
                  {day}
                </Text>
              </Tooltip>
            );
          }}
          displayPlaceholderForcefully
          {...form.getInputProps('scheduled_date')}
        />

        <Textarea
          label={
            <Text fw={500} size="caption_l">
              <Translation
                tkey="scheduleModal.inputs.note.label"
                // @ts-expect-error ignore
                components={{
                  Text: <Text c="dimmed" component="span" size="caption_l" />,
                }}
              />
            </Text>
          }
          id="description"
          rows={6}
          placeholder={t('scheduleModal.inputs.note.placeholder')}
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

        {ircAction === 'completed' && (
          <FormElements
            id="images"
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
            buttonContent={'Upload Photo/Docs'}
            {...form.getInputProps('images')}
            mb={rem(26)}
          />
        )}
        <Stack gap={rem(6)}>
          <Button size="sm" fs={'caption_l'} fw={500} type="submit">
            <Translation tkey="scheduleModal.buttons.schedule" />
          </Button>

          <Button
            size="sm"
            fw={500}
            fs={'caption_l'}
            variant="default"
            type="button"
            onClick={() => modals.close('physical-visit')}
          >
            <Translation tkey="scheduleModal.buttons.cancel" />
          </Button>
        </Stack>
      </Stack>
    </Card>
  );
}
const PhysicalVisitModal = withForm<TPhysicalVisitForm>({
  url: '/physical-visits',
  mode: 'controlled',
  initialValues: {
    images: { title: '', id: '', file: '' },
    description: '',
    scheduled_date: null,
    irc_status: 'pending',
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

      images: Array.isArray(data.images)
        ? (data.images as UploadResponse[]).map((item) => item.id)
        : data.images?.id
          ? [data.images.id]
          : [],
    };
    return clearObject(physicalVisitData);
  },
  postSubmissionOptions: {
    onSuccess: (data, { params }) => {
      // Invalidate multiple queries
      const ircId = data?.data?.irc;
      queryClient.prefetchQuery({
        queryKey: [`/irc/${ircId}/`, null],
        queryFn: () =>
          cax()
            .get(`/irc/${ircId}`)
            .then((res) => res?.data)
            .catch((err) => err?.response?.data),
      });

      const queriesToInvalidate = [
        [`physical-visits/logs/`, `irc=${data?.data?.irc}&limit=all`],
        [`/physical-visits/`],
        ['/physical-visits/', `irc=${data?.data?.irc}`],
        ['/irc/activity-timelines/'],
        [`/irc/${params.id}/system-validation/`],
      ];
      queryClient.refetchQueries({
        queryKey: ircQueryOption(params?.id as ID).queryKey,
      });

      queriesToInvalidate.forEach((queryKey) => {
        queryClient.invalidateQueries({ queryKey });
      });

      modals.close('physical-visit');
    },
  },
})({ Component: PhysicalVisitFields });
export default PhysicalVisitModal;
