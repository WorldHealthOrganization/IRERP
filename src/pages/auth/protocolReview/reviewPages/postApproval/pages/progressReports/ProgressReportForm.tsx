import { POST_APPROVAL_REPORT_TYPES } from '@/constants/protocols';
import { IListReponse } from '@/interface/api.interface';
import { ProtocolPostApprovalParams } from '@/interface/protocol.interface';
import {
  postApprovalReportFormSchema,
  TPostApprovalReportForm,
} from '@/validations/protocol/postApproval.validation';
import FormElements from '@components/Form/Elements';
import { FormValues } from '@hocs/withForm/devTools/FormValues';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import { Button, Card, Grid, rem, Stack } from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PostApprovalTitleComponent from '../../components/TitleComponent';
import { usePostApprovalReportsMutation } from '../../hooks/usePostApprovalReportMutation';
import { IProgressReportField } from '../../protocolPostApproval.interface';
import ProgressReportDynamicFields from './components/ProgressReportDynamicFields';
import {
  getProgressReportFormValues,
  transformProgressReportFormValues,
} from './utils';

export default function ProgressReportForm() {
  const { t } = useTranslation();
  const { reportId, id } = useParams<ProtocolPostApprovalParams>();
  const navigate = useNavigate();
  const form = useForm<TPostApprovalReportForm>({
    initialValues: {
      protocol: id as ID,
      action_title: '',
      action_details: '',
      report_type: POST_APPROVAL_REPORT_TYPES.PROGRESS_REPORT,
      progress_reports: [],
      related_files: [],
    },
    validate: zodResolver(postApprovalReportFormSchema()),
    transformValues(values) {
      return transformProgressReportFormValues(values);
    },
  });

  const reportFieldsQuery = useFetch<'get', IListReponse<IProgressReportField>>(
    `/protocols/checklist-configs/`,
    'get',
  );

  const reportDynamicFields = useMemo(() => {
    if (!reportFieldsQuery.data?.data?.results) return [];
    return reportFieldsQuery.data.data.results.map((f) => ({
      ...f,
      type: f.key,
      question: f.id,
      is_applicable: 'yes',
      description: '',
    }));
  }, [reportFieldsQuery.data?.data?.results]);

  useEffect(() => {
    if (reportFieldsQuery.isSuccess && reportDynamicFields.length > 0) {
      form.setValues(
        getProgressReportFormValues(
          reportDynamicFields as IProgressReportField[],
          id,
        ),
      );
    }
  }, [reportFieldsQuery.isSuccess]);
  const mutation = usePostApprovalReportsMutation({
    url: `/protocols/actionable-reports/progress-report/`,
  });
  function onSubmit(values: TPostApprovalReportForm) {
    mutation.mutate(values);
  }

  return (
    <Card component="form" onSubmit={form.onSubmit(onSubmit)}>
      <Stack>
        <PostApprovalTitleComponent
          title={`${reportId ? 'Update' : 'Add'} Progress Report`}
          subtitle="You are about to submit the progress report for your approved protocol. Please review all details before submission."
        />
        <Stack>
          <FormElements
            type="text"
            label="Report Title"
            placeholder="Enter progress report title"
            {...form.getInputProps('action_title')}
          />
          {form.getValues().progress_reports?.map((f, i) => (
            <ProgressReportDynamicFields
              key={f.type}
              form={form}
              field={f as IProgressReportField}
              i={i}
            />
          ))}
          <FormElements
            type="textarea"
            id="action_details"
            label="Description of Overall Progress Report"
            placeholder="Describe the report..."
            {...form.getInputProps('action_details')}
          />

          <FormElements
            id="related_files"
            type="file"
            label="Progress Report Document"
            uploadPlaceholder=""
            buttonContent="Upload Document"
            arrformat={true}
            DropzoneProps={{
              multiple: true,
              accept: {
                // 'image/*': [...___ACCEPTED_IMAGE_EXTENSIONS__],
                'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                'application/msword': ___ACCEPTED_WORD_FILE_EXTENSIONS__,
              },
            }}
            {...form.getInputProps('related_files')}
          />
        </Stack>
        <Grid w="full" gutter={rem(8)}>
          <Grid.Col span={6}>
            <Button
              variant="default"
              fw={500}
              fz="caption_l"
              type="button"
              size="sm"
              w="100%"
              onClick={() => {
                form.reset();
                navigate(-1);
              }}
            >
              {t('common.buttons.cancel')}
            </Button>
          </Grid.Col>
          <Grid.Col span={6}>
            <Button
              variant="filled"
              fw={500}
              fz="caption_l"
              type="submit"
              size="sm"
              w="100%"
            >
              {t('postApproval.progressReports.form.buttons.submit')}
            </Button>
          </Grid.Col>
        </Grid>
      </Stack>
      <FormValues mode="controlled" form={form} formState={{}} />
    </Card>
  );
}
