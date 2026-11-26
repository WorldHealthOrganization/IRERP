import { TFile } from '@/validations/misc.validation';
import {
  BankDetails,
  EducationAndExpertise,
  PersonalInformation,
  ProfessionalInformation,
} from '@/validations/user.validation';
import { userProfileQueryOption } from '@hooks/useUserQuery';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import { isNotEmptyArray } from '@utils/array.utils';
import { isEditorContentEmpty } from '@utils/checkEditorContentEmpty.utils';
import { clearObject } from '@utils/objectUtils';
import spreadOnCondition from '@utils/spreadOnCondition';
import trycatch from '@utils/trycatch';
import dayjs from 'dayjs';

type PersonalInformationApiBody = Omit<
  PersonalInformation,
  | 'temporary_address'
  | 'permanent_address'
  | 'date_of_birth'
  | 'government_id'
  | 'file_signature'
> & {
  address: {
    temporary: {
      country: string;
      state: string;
      city: string;
      street_address?: string;
    };
    permanent?: {
      country: string;
      state: string;
      city: string;
      street_address?: string;
    };
  };
  date_of_birth: string;
  government_id: string[];
  file_signature: string[];
};

export async function personalInformationFormValueConverter(
  values: PersonalInformation,
): Promise<PersonalInformationApiBody | null> {
  const [data] = await trycatch<PersonalInformationApiBody>(async () => {
    const body: PersonalInformationApiBody = {
      ...values,
      address: {
        temporary: {
          country: values.temporary_address.country,
          state: values.temporary_address.state,
          city: values.temporary_address.city,
          street_address: values.temporary_address.street_address ?? undefined,
        },
        ...spreadOnCondition(
          !!values.is_different_address && !!values.permanent_address,
          {
            permanent: {
              country: values?.permanent_address?.country,
              state: values?.permanent_address?.state,
              city: values?.permanent_address?.city,
              street_address: values?.permanent_address?.street_address,
            },
          },
        ),
      },
      date_of_birth: dayjs(values.date_of_birth).format('YYYY-MM-DD'),
      government_id: (values?.government_id as TFile)?.id
        ? [(values?.government_id as TFile)?.id as string]
        : [],
      file_signature: (values?.file_signature as TFile)?.id
        ? [(values?.file_signature as TFile)?.id as string]
        : [],
    };
    return body;
  });
  return data;
}

export async function professionalInformationFormValueConverter(
  values: ProfessionalInformation,
): Promise<Partial<ProfessionalInformation> | null> {
  const [data] = await trycatch(async () => {
    const body: Record<string, unknown> = { ...values };
    body.institutions = values.institutions.map((institute) => {
      const i: Record<string, unknown> &
        Omit<ProfessionalInformation['institutions'][0], 'institution'> = {
        ...institute,
      };
      if (Number.isNaN(Number(institute.institution))) {
        i.institution = null;
        i.name = institute.institution;
      }
      if (i.working_status === 'other' && i.current_status) {
        i.working_status = i.current_status;
      }
      return clearObject(i);
    });
    return body;
  });
  return data;
}

export async function educationAndExpertiseFormSubmitHandler({
  data,
}: {
  data: Partial<EducationAndExpertise>;
}) {
  const [_, error] = await trycatch(async () => {
    const body = { ...data };
    await cax().post(
      `/profiles/education/`,
      data.educational_institutions?.map((institution) => {
        const inst = {
          ...institution,
          files:
            (Array.isArray(institution?.files) &&
              institution?.files?.length > 0) ||
            institution?.files
              ? [
                  Array.isArray(institution?.files)
                    ? (institution?.files as TFile[])?.map((f) => f?.id)
                    : institution?.files?.id,
                ].flat()
              : null,
        };
        return clearObject(inst);
      }),
    );
    await cax().post(
      `/profiles/training-certificates/`,
      isNotEmptyArray(data?.trainings)
        ? data.trainings?.map((training) => ({
            training_certificate: training.training_certificate,
            files: (training?.files as TFile)?.id
              ? [(training?.files as TFile)?.id]
              : [],
          }))
        : [],
    );
    if (Array.isArray(data.languages)) {
      await cax().post(`/profiles/language/`, data.languages);
    }
    const {
      educational_institutions,

      trainings,

      languages,
      ...restBody
    } = body;

    await cax().post('/profiles/info/', {
      ...restBody,
      publications: isEditorContentEmpty(restBody?.publications as string)
        ? null
        : restBody?.publications,
    });

    queryClient.invalidateQueries({
      queryKey: userProfileQueryOption().queryKey,
    });
  });

  return error;
}

export async function bankDetailsFormSubmitHandler(data: BankDetails) {
  const { add_bank_details, ...body } = data;
  if (add_bank_details) {
    await cax().post('/profiles/bank-details/', body);
  } else {
    await cax().delete('/profiles/bank-details/');
  }
  queryClient.invalidateQueries({
    queryKey: userProfileQueryOption().queryKey,
  });
  // the dashboard "add bank details" alert depends on this data
  queryClient.invalidateQueries({ queryKey: ['/user-dashboard/alerts/'] });
}
