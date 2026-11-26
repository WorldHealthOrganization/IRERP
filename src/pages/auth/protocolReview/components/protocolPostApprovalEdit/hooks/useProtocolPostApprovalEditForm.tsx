import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { formatDateToApi } from '@/utils/date.utils';
import {
  protocolEditFormSchema,
  TProtocolEditForm,
} from '@/validations/protocol/postApproval.validation';
import { useForm, UseFormReturnType } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';

interface IUseProtocolPostApprovalEditForm {
  form: UseFormReturnType<TProtocolEditForm>;
}

export default function useProtocolPostApprovalEditForm(): IUseProtocolPostApprovalEditForm {
  const { id } = useParams<ProtocolReviewParams>();
  const { protocol: protocolData } = useProtocolReviewUtils({
    protocolId: id,
  });

  const initialValues = useMemo<TProtocolEditForm>(() => {
    const plan = protocolData?.implementation_plan;

    return {
      enrollment_start_date: formatDateToApi(plan?.enrollment_start_date),
      enrollment_completion_date: formatDateToApi(
        plan?.enrollment_completion_date,
      ),
      study_completion_date: formatDateToApi(plan?.study_completion_date),
      recruitment_status: plan?.recruitment_status?.toString() || '',
    } as TProtocolEditForm;
  }, [protocolData]);

  const form = useForm<TProtocolEditForm>({
    initialValues,
    validate: zodResolver(protocolEditFormSchema()),
    // Return a new object: dates go to the API as strings (null when empty)
    transformValues: (values) =>
      ({
        ...values,
        enrollment_start_date: formatDateToApi(values.enrollment_start_date),
        enrollment_completion_date: formatDateToApi(
          values.enrollment_completion_date,
        ),
        study_completion_date: formatDateToApi(values.study_completion_date),
      }) as TProtocolEditForm,
  });

  useEffect(() => {
    if (protocolData) {
      form.initialize(initialValues);
    }
  }, [initialValues, protocolData]);

  return {
    form,
  };
}
