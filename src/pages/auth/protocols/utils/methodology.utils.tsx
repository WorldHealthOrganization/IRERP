import { IMethodology, TMethodologyForm } from '@/interface/protocol.interface';
import { deepCopy } from '@utils/objectUtils';
import { UploadResponse } from '@utils/uploadFile';
import { produce } from 'immer';
import { protocolInitialValues } from '../forms/constants';

export function getMethodologyValues(
  data: IMethodology | null | undefined,
): TMethodologyForm {
  if (!data) return protocolInitialValues.methodology;

  const defaults = protocolInitialValues.methodology;
  // Same object, converted from the API shape to the form shape below
  return produce(deepCopy(data) as unknown as TMethodologyForm, (draft) => {
    draft.intervention_detail = {
      ...defaults.intervention_detail,
      ...data?.intervention_detail,
    };
    draft.is_clinical_trial = data?.is_clinical_trial === true ? 'yes' : 'no';
    draft.has_data_monitoring =
      data?.has_data_monitoring === true ? 'yes' : 'no';
    draft.study_design =
      data?.study_design === null ? 'OTHER' : data?.study_design;

    if (data?.purpose_of_study_other) {
      draft?.purpose_of_study?.push('OTHER');
    }
  });
}
type FileFields =
  | 'dda_approved_file'
  | 'add_questionnaire'
  | 'data_monitoring_file'
  | 'sample_size_file';

/** Methodology as sent to the API: uploaded files are sent as their IDs. */
type TMethodologyPayload = Omit<TMethodologyForm, FileFields> &
  Partial<Record<FileFields, ID[]>>;

// Returns the API payload; typed as the form type because the protocol
// request objects reuse the form types (as the other step transforms do).
export const transformMehodologyValues = (
  methodology: TMethodologyForm,
): TMethodologyForm => {
  const payload = produce(
    deepCopy(methodology) as unknown as TMethodologyPayload,
    (draft) => {
      draft.study_design =
        methodology.study_design === 'OTHER' ? null : methodology.study_design;
      draft.sample_size_global =
        (!!methodology.sample_size_global &&
          Number(methodology.sample_size_global)) ||
        (!!methodology.sample_size_local &&
          Number(methodology.sample_size_local)) ||
        null;
      draft.sample_size_local =
        (!!methodology.sample_size_local &&
          Number(methodology.sample_size_local)) ||
        null;
      //purpose of study
      draft.purpose_of_study = Array.isArray(methodology.purpose_of_study)
        ? methodology.purpose_of_study.filter((item) => item !== 'OTHER')
        : null;

      // allocation concealment
      draft.allocation_concealment =
        methodology.allocation_concealment === 'OTHER'
          ? null
          : methodology.allocation_concealment;
      //document approval file
      draft.dda_approved_file = methodology.dda_approved_file?.map(
        (file) => (file as UploadResponse)?.id,
      );
      //add questionnaires
      draft.add_questionnaire = methodology.add_questionnaire?.map(
        (file) => (file as UploadResponse)?.id,
      );
      //data monitoring file
      draft.data_monitoring_file = methodology.data_monitoring_file?.map(
        (file) => (file as UploadResponse)?.id,
      );
      //sample size file
      draft.sample_size_file = methodology.sample_size_file?.map(
        (file) => (file as UploadResponse)?.id,
      );
      draft.is_clinical_trial =
        methodology.is_clinical_trial === 'yes' ? true : false;
      draft.has_data_monitoring =
        methodology.has_data_monitoring === 'yes' ? true : false;
      //sequence generator
      draft.sequence_generator =
        methodology.sequence_generator === 'OTHER'
          ? null
          : methodology.sequence_generator;
    },
  );
  return payload as unknown as TMethodologyForm;
};
