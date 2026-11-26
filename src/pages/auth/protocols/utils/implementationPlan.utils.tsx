import {
  IImplementaionPlan,
  TImplementationPlanForm,
} from '@/interface/protocol.interface';
import { deepCopy } from '@utils/objectUtils';
import dayjs from 'dayjs';
import { produce } from 'immer';
import { protocolInitialValues } from '../forms/constants';

export function getImplementationPlanValues(
  data: IImplementaionPlan | null | undefined,
): TImplementationPlanForm {
  if (!data) return protocolInitialValues.implementation_plan;

  return produce(
    deepCopy(data) as unknown as TImplementationPlanForm,
    (draft) => {
      draft.enrollment_start_date = dayjs(data.enrollment_start_date).toDate();
      draft.enrollment_completion_date =
        dayjs(data.enrollment_completion_date).toDate() || null;
      draft.study_completion_date =
        dayjs(data.study_completion_date).toDate() || null;
      draft.is_multi_country_research = data.is_multi_country_research
        ? 'yes'
        : 'no';
      draft.research_countries = Array.isArray(data.research_countries)
        ? data.research_countries.map((country) => {
            // @ts-expect-error fix later
            if (country?.id) {
              // @ts-expect-error fix later
              return country.id.toString();
            }
            return country.toString();
          })
        : [];
      draft.is_multisite = data.is_multisite ? 'yes' : 'no';
      draft.provinces = Array.isArray(data.provinces)
        ? data.provinces.map(
            // @ts-expect-error fix later
            (prov) => prov?.id?.toString() ?? '',
          )
        : [];
      draft.recruitment_status =
        data.recruitment_status === null
          ? 'other'
          : (data.recruitment_status?.toString() ?? '');
      draft.site_institutions =
        data?.site_institutions?.map((inst) => ({
          ...inst,
          institution: String(inst.institution),
          no_bed_not_applicable: inst.no_bed === null ? true : false,
        })) ?? [];

      // draft.implementing_institutions =
      //   data?.site_institutions
      //     ?.filter((inst) => inst?.is_key_institute)
      //     .map((inst) => inst?.name) ?? [];
    },
  );
}
export function transformImplementationPlanValues(
  values: TImplementationPlanForm,
) {
  return produce(deepCopy(values), (draft) => {
    draft.enrollment_start_date = values.enrollment_start_date
      ? dayjs(values.enrollment_start_date).format('YYYY-MM-DD')
      : null;

    draft.enrollment_completion_date = values.enrollment_completion_date
      ? dayjs(values.enrollment_completion_date).format('YYYY-MM-DD')
      : null;

    draft.study_completion_date = values.study_completion_date
      ? dayjs(values.study_completion_date).format('YYYY-MM-DD')
      : null;
    draft.recruitment_status =
      values.recruitment_status === 'other' ? null : values.recruitment_status;
    // @ts-expect-error fix later
    draft.is_multi_country_research =
      values.is_multi_country_research === 'yes' ? true : false;
    // @ts-expect-error fix later
    draft.is_multisite = values.is_multisite === 'yes' ? true : false;
    draft.site_institutions?.forEach((site) => {
      const isValidId =
        (typeof site.institution === 'string' &&
          /^\d+$/.test(site.institution)) ||
        (typeof site.institution === 'number' &&
          Number.isInteger(site.institution));

      if (!isValidId) {
        site.institution = null;
      }
    });
  });
}

export function cleanCompare(
  d1: Date | null | undefined | string,
  d2: Date | null | undefined | string,
) {
  if (!d1 || !d2) return true;
  const date1 = new Date(d1);
  const date2 = new Date(d2);
  date1.setHours(0, 0, 0, 0);
  date2.setHours(0, 0, 0, 0);
  return date2 > date1;
}
