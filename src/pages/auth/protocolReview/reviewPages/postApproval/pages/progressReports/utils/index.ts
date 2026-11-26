import { POST_APPROVAL_REPORT_TYPES } from '@/constants/protocols';
import { TPostApprovalReportForm } from '@/validations/protocol/postApproval.validation';
import { UploadResponse } from '@utils/uploadFile';
import { IProgressReportField } from '../../../protocolPostApproval.interface';

export function getProgressReportFormValues(
  reportDynamicFields?: IProgressReportField[],
  protocolId?: ID,
) {
  const baseFields = {
    protocol: protocolId as ID,
    action_title: '',
    action_details: '',
    report_type: POST_APPROVAL_REPORT_TYPES.PROGRESS_REPORT,
    progress_reports: [],
    related_files: [],
  };

  if (reportDynamicFields) {
    return {
      ...baseFields,
      progress_reports: reportDynamicFields,
    };
  }

  return { ...baseFields };
}

export function transformProgressReportFormValues(
  values: TPostApprovalReportForm,
) {
  return {
    ...values,
    progress_reports: values.progress_reports?.map((f) => {
      return {
        ...f,
        is_applicable: f.is_applicable === 'yes' ? true : false,
      };
    }),
    related_files: (values.related_files as UploadResponse[])?.map((f) => f.id),
  };
}
