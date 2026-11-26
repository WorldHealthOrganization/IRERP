import {
  physicalVisitFormSchema,
  TPhysicalVisitForm,
} from '@/validations/physicalVisit.validation';
import FormElements from '@components/Form/Elements';
import HelperText from '@components/Form/helperText';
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
  Divider,
  Grid,
  Group,
  rem,
  Stack,
  Text,
  Textarea,
  Tooltip,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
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

  const { settings, refetch } = useAppSettings('irc_approval');

  useEffect(() => {
    refetch?.();
  }, []);

  useEffect(() => {
    if (!form.getValues().payment_made_to_individual) {
      form.setFieldValue('amount_paid', '');
    }
  }, [form.getValues().payment_made_to_individual]);

  return (
    <Card py={'lg'} px={'xs'} radius={'md'} bg={'white'}>
      <Stack gap={rem(3)}>
        <Group justify="space-between">
          <Text size={'body_m'} fw={500}>
            <Translation tkey="completeModal.title" />
          </Text>
          <ActionIcon
            variant="default"
            bg={'gray.1'}
            size={'sm'}
            onClick={() => modals.close('complete-visit')}
          >
            <IconX size={16} color="gray" />
          </ActionIcon>
        </Group>
        <Text fw={400} size="caption_l" c={'dimmed'} mb={'lg'}>
          <Translation tkey="completeModal.desc" />
        </Text>
        <Stack>
          <FormElements
            label={t('completeModal.inputs.date.label')}
            type="date-picker"
            placeholder="MM/DD/YYYY"
            id="scheduled_date"
            mb="xs"
            style={{ width: '50%' }}
            maxDate={new Date()}
            renderDay={(date) => {
              const day = date.getDate();
              const isFuture = date > new Date();

              return (
                <Tooltip
                  label="Visited date can't be in future."
                  disabled={!isFuture}
                  withArrow
                  openDelay={200}
                >
                  <Text
                    style={{
                      pointerEvents: 'auto',
                      opacity: isFuture ? 0.4 : 1,
                    }}
                  >
                    {day}
                  </Text>
                </Tooltip>
              );
            }}
            {...form.getInputProps('scheduled_date')}
          />

          <FormElements
            id="visit_performed_by"
            type="text"
            label={t('completeModal.inputs.performedBy.label')}
            placeholder={t('completeModal.inputs.performedBy.placeholder')}
            {...form.getInputProps('visit_performed_by')}
          />
          {/* <FormElements
            label={t('completeModal.inputs.visitDetails.label')}
            type="textarea"
            id="description"
            rows={6}
            placeholder={t('completeModal.inputs.visitDetails.placeholder')}
            mb={'md'}
            {...form.getInputProps('description')}
          /> */}

          <Textarea
            label={
              <Text fw={500} size="caption_l">
                <Translation tkey="completeModal.inputs.visitDetails.label" />
              </Text>
            }
            id="description"
            rows={6}
            placeholder={t('completeModal.inputs.visitDetails.placeholder')}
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
            uploadPlaceholder="IMAGE, PDF"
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
            buttonContent={'Attach Documents'}
            {...form.getInputProps('images')}
            mb={rem(26)}
          />
          {!!settings?.payment_for_physical_visit && (
            <Stack mb={rem(10)} gap={rem(5)}>
              <FormElements
                id="payment_made_to_individual"
                label="Payment made to the individual(s) conducting this visit"
                type="switch"
                {...form.getInputProps('payment_made_to_individual', {
                  type: 'checkbox',
                })}
              />

              {form.getValues().payment_made_to_individual && (
                <>
                  <FormElements
                    type="currency"
                    id="amount_paid"
                    placeholder="eg. 5000,000 USD"
                    label="Amount Paid"
                    allowDecimal={false}
                    {...form.getInputProps('amount_paid')}
                  />
                  <HelperText helperText="Specify the amount if the payment was made during the visit" />
                </>
              )}
              <Divider my={rem(4)} />
            </Stack>
          )}
        </Stack>
        <Grid>
          <Grid.Col span={6}>
            <Button
              w="100%"
              size="sm"
              fw={500}
              fs={'caption_l'}
              variant="default"
              type="button"
              onClick={() => modals.close('complete-visit')}
            >
              <Translation tkey="completeModal.button.back" />
            </Button>
          </Grid.Col>
          <Grid.Col span={6}>
            <Button size="sm" fs={'caption_l'} fw={500} type="submit" w="100%">
              <Translation tkey="completeModal.button.confirm" />
            </Button>
          </Grid.Col>
        </Grid>
      </Stack>
    </Card>
  );
}
const CompletePhysicalVisit = withForm<TPhysicalVisitForm>({
  url: `/physical-visits/complete`,
  mode: 'controlled',
  initialValues: {
    images: { title: '', id: '', file: '' },
    description: '',
    visit_performed_by: '',
    amount_paid: '',
    payment_made_to_individual: false,
    scheduled_date: null,
    irc_status: '', // or 'pending' if you want to match the schema default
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
      visit_performed_by: data.visit_performed_by,
      amount_paid: Number(data.amount_paid?.split('_')[1] || 0),
      currency: data.amount_paid?.split('_')[0],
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
      queryClient.refetchQueries({
        queryKey: ircQueryOption(params?.id as ID).queryKey,
      });

      const queriesToInvalidate = [
        [`physical-visits/logs/`, `irc=${data?.data?.irc}&limit=all`],
        [`/physical-visits/`],
        ['/irc/activity-timelines/'],
        [`/irc/${params.id}/system-validation/`],
      ];

      queriesToInvalidate.forEach((queryKey) => {
        queryClient.invalidateQueries({ queryKey });
      });

      modals.close('complete-visit');
    },
  },
})({ Component: PhysicalVisitFields });
export default CompletePhysicalVisit;
