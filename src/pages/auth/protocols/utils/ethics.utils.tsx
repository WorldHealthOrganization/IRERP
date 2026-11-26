import {
  IEthicsAndRiskAssessment,
  TEthicsAndRiskAssesmentForm,
} from '@/interface/protocol.interface';
import { deepCopy } from '@utils/objectUtils';
import { UploadResponse } from '@utils/uploadFile';
import { produce } from 'immer';
import { protocolInitialValues } from '../forms/constants';

export function getEthicsValues(
  data: IEthicsAndRiskAssessment | null | undefined,
): TEthicsAndRiskAssesmentForm {
  if (!data) return protocolInitialValues.ethics;
  const transformedData = produce(
    deepCopy(data) as unknown as TEthicsAndRiskAssesmentForm,
    (draft) => {
      draft.has_human_subjects =
        typeof data.has_human_subjects === 'boolean' && data.has_human_subjects
          ? 'yes'
          : 'no';
      draft.has_safeguard =
        typeof data.has_safeguard === 'boolean' && data.has_safeguard
          ? 'yes'
          : 'no';
      draft.use_of_new_medical_treatment =
        typeof data.use_of_new_medical_treatment === 'boolean' &&
        data.use_of_new_medical_treatment
          ? 'yes'
          : 'no';
      draft.is_shipped_outside =
        typeof data.is_shipped_outside === 'boolean' && data.is_shipped_outside
          ? 'yes'
          : 'no';
      draft.collection_bio_samples =
        typeof data.collection_bio_samples === 'boolean' &&
        data.collection_bio_samples
          ? 'yes'
          : 'no';

      draft.use_of_ionizing_radiation =
        typeof data.use_of_ionizing_radiation === 'boolean' &&
        data.use_of_ionizing_radiation
          ? 'yes'
          : 'no';

      draft.involvement_of_pain =
        typeof data.involvement_of_pain === 'boolean' &&
        data.involvement_of_pain
          ? 'yes'
          : 'no';

      draft.collection_of_sensitive_data =
        typeof data.collection_of_sensitive_data === 'boolean' &&
        data.collection_of_sensitive_data
          ? 'yes'
          : 'no';

      draft.use_of_assisted_reproductive_tech =
        typeof data.use_of_assisted_reproductive_tech === 'boolean' &&
        data.use_of_assisted_reproductive_tech
          ? 'yes'
          : 'no';

      draft.stem_cell_research =
        typeof data.stem_cell_research === 'boolean' && data.stem_cell_research
          ? 'yes'
          : 'no';

      draft.genetic_genomic_research =
        typeof data.genetic_genomic_research === 'boolean' &&
        data.genetic_genomic_research
          ? 'yes'
          : 'no';
      draft.biosafety_risk =
        typeof data.biosafety_risk === 'boolean' && data.biosafety_risk
          ? 'yes'
          : 'no';
      draft.vulnerable_group =
        data.vulnerable_group?.map((item) => String(item)) ?? [];

      draft.language_of_consent =
        data.language_of_consent?.map((item) => String(item)) ?? [];

      if (data.other_language) {
        draft.language_of_consent.push('OTHER');
      }

      draft.participant_category =
        (data.participant_category as unknown as ID[])?.map((item) =>
          String(item),
        ) ?? [];
      if (draft.other_participant_category) {
        draft.participant_category.push('OTHER');
      }
      draft.consent_obtainers =
        data.consent_obtainers?.map((item) => String(item)) ?? [];
      draft.type_of_consents =
        data.type_of_consents?.map((item) => String(item)) ?? [];
      draft.risk_applies_to =
        data.risk_applies_to?.map((item) => String(item)) ?? [];
      draft.participant_risk_level =
        data.participant_risk_level?.toString() ?? '';
      if (data?.other_consent_obtainer) {
        draft?.consent_obtainers?.push('OTHER');
      }
    },
  );

  return transformedData;
}
export const transformEthicsValues = (ethics: TEthicsAndRiskAssesmentForm) => {
  return produce(deepCopy(ethics), (draft) => {
    //consent obtainers
    draft.consent_obtainers = ethics?.consent_obtainers?.filter(
      (item) => item !== 'OTHER',
    );
    //language of consent
    draft.language_of_consent = ethics?.language_of_consent?.filter(
      (item) => item !== 'OTHER',
    );
    //participant category
    draft.participant_category = ethics?.participant_category?.filter(
      (item) => item !== 'OTHER',
    );
    //type of consent
    draft.type_of_consents = ethics?.type_of_consents?.filter(
      (item) => item !== 'OTHER',
    );
    //risk applies to
    draft.risk_applies_to = ethics?.risk_applies_to?.filter(
      (item) => item !== 'OTHER',
    );

    draft.has_human_subjects =
      ethics.has_human_subjects === 'yes' ? true : false;
    draft.is_shipped_outside =
      draft.is_shipped_outside === 'yes' ? true : false;

    draft.has_safeguard = ethics.has_safeguard === 'yes' ? true : false;

    draft.use_of_new_medical_treatment =
      ethics.use_of_new_medical_treatment === 'yes' ? true : false;

    draft.collection_bio_samples =
      ethics.collection_bio_samples === 'yes' ? true : false;

    draft.use_of_ionizing_radiation =
      ethics.use_of_ionizing_radiation === 'yes' ? true : false;

    draft.involvement_of_pain =
      ethics.involvement_of_pain === 'yes' ? true : false;

    draft.collection_of_sensitive_data =
      ethics.collection_of_sensitive_data === 'yes' ? true : false;

    draft.use_of_assisted_reproductive_tech =
      ethics.use_of_assisted_reproductive_tech === 'yes' ? true : false;

    draft.stem_cell_research =
      ethics.stem_cell_research === 'yes' ? true : false;

    draft.genetic_genomic_research =
      ethics.genetic_genomic_research === 'yes' ? true : false;

    draft.consent_document = ethics.consent_document?.map(
      (file) => (file as UploadResponse)?.id,
    );

    draft.consent_document_in_local_language =
      ethics.consent_document_in_local_language?.map(
        (file) => (file as UploadResponse)?.id,
      );

    draft.compensation_plan = ethics.compensation_plan?.map(
      (file) => (file as UploadResponse)?.id,
    );

    draft.biosafety_risk = ethics.biosafety_risk === 'yes' ? true : false;
  });
};
