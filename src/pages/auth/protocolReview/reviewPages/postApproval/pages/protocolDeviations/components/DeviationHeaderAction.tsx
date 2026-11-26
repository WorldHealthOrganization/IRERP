import { POST_APPROVAL_REPORT_TYPES } from '@/constants/protocols';
import { postApprovalReportFormSchema } from '@/validations/protocol/postApproval.validation';
import { TFieldSet } from '@components/Form';
import useTranslation from '@hooks/useTranslation';
import { Button, Group, Skeleton } from '@mantine/core';
import { handleOpenPostApprovalSubmissionModal } from '../../../components/PostApprovalSubmissionModal';
import { usePostApprovalUtils } from '../../../hooks/usePostApprovalUtils';

export default function DeviationHeaderAction() {
  const { t } = useTranslation();
  const { canSubmitPostApprovalRequest, isLoading } = usePostApprovalUtils(
    POST_APPROVAL_REPORT_TYPES.DEVIATION_REPORT,
  );

  if (isLoading) {
    return <Skeleton height={35} width={190} />;
  }

  if (!canSubmitPostApprovalRequest) {
    return;
  }

  const modalFormProps = {
    reportType: POST_APPROVAL_REPORT_TYPES.DEVIATION_REPORT,
    title: t('postApproval.protocolDeviations.submissionModal.title'),
    desc: t('postApproval.protocolDeviations.submissionModal.desc'),
    submitButtonLabel: t(
      'postApproval.protocolDeviations.submissionModal.submitButtonLabel',
    ),
    fieldSets: [
      {
        legend: '',
        fields: [
          {
            id: 'action_title',
            label: t(
              'postApproval.protocolDeviations.submissionModal.inputs.title.label',
            ),
            placeholder: t(
              'postApproval.protocolDeviations.submissionModal.inputs.title.label',
            ),
            type: 'text',
            span: 12,
          },
          {
            id: 'action_details',
            label: t(
              'postApproval.protocolDeviations.submissionModal.inputs.description.label',
            ),
            placeholder: t(
              'postApproval.protocolDeviations.submissionModal.inputs.description.label',
            ),
            type: 'textarea',
            span: 12,
          },
          {
            id: 'related_files',
            type: 'file',
            label: t(
              'postApproval.protocolDeviations.submissionModal.inputs.file.label',
            ),
            uploadPlaceholder: '',
            buttonContent: t(
              'postApproval.protocolDeviations.submissionModal.inputs.file.placeholder',
            ),
            arrformat: true,
            DropzoneProps: {
              accept: {
                // 'image/*': [...___ACCEPTED_IMAGE_EXTENSIONS__],
                'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                'application/msword': ___ACCEPTED_WORD_FILE_EXTENSIONS__,
              },
            },
            span: 12,
          },
        ],
      },
    ] as TFieldSet[],

    initialValues: {
      action_title: '',
      action_details: '',
      related_files: [],
    },
    validationSchema: postApprovalReportFormSchema(),
  };

  return (
    <Group>
      <Button
        size="sm"
        type="button"
        onClick={() => handleOpenPostApprovalSubmissionModal(modalFormProps)}
      >
        Submit Deviation Request
      </Button>
    </Group>
  );
}
