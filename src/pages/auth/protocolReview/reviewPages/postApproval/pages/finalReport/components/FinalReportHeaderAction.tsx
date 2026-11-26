import { POST_APPROVAL_REPORT_TYPES } from '@/constants/protocols';
import { ProtocolPostApprovalParams } from '@/interface/protocol.interface';
import { postApprovalReportFormSchema } from '@/validations/protocol/postApproval.validation';
import { TFieldSet } from '@components/Form';
import useTranslation from '@hooks/useTranslation';
import { Button, Group, Skeleton } from '@mantine/core';
import { useParams } from 'react-router-dom';
import { handleOpenPostApprovalSubmissionModal } from '../../../components/PostApprovalSubmissionModal';
import { usePostApprovalUtils } from '../../../hooks/usePostApprovalUtils';

export default function FinalReportHeaderAction() {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolPostApprovalParams>();
  const { canSubmitPostApprovalRequest, isLoading } = usePostApprovalUtils(
    POST_APPROVAL_REPORT_TYPES.FINAL_REPORT,
  );

  if (isLoading) {
    return <Skeleton height={35} width={190} />;
  }

  if (!canSubmitPostApprovalRequest) {
    return;
  }

  const modalFormProps = {
    reportType: POST_APPROVAL_REPORT_TYPES.FINAL_REPORT,
    title: t('postApproval.protocolFinalReports.submissionModal.title'),
    desc: t('postApproval.protocolFinalReports.submissionModal.desc'),
    submitButtonLabel: t(
      'postApproval.protocolFinalReports.submissionModal.submitButtonLabel',
    ),
    fieldSets: [
      {
        legend: '',
        fields: [
          {
            id: 'action_title',
            label: t(
              'postApproval.protocolFinalReports.submissionModal.inputs.title.label',
            ),
            placeholder: t(
              'postApproval.protocolFinalReports.submissionModal.inputs.title.label',
            ),
            type: 'text',
            span: 12,
          },
          {
            id: 'action_details',
            label: t(
              'postApproval.protocolFinalReports.submissionModal.inputs.description.label',
            ),
            placeholder: t(
              'postApproval.protocolFinalReports.submissionModal.inputs.description.label',
            ),
            type: 'textarea',
            span: 12,
          },
          {
            id: 'related_files',
            type: 'file',
            label: t(
              'postApproval.protocolFinalReports.submissionModal.inputs.file.label',
            ),
            uploadPlaceholder: '',
            buttonContent: t(
              'postApproval.protocolFinalReports.submissionModal.inputs.file.placeholder',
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
      protocol: id as ID,
      report_type: POST_APPROVAL_REPORT_TYPES.FINAL_REPORT,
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
        Submit Final Report Request
      </Button>
    </Group>
  );
}
