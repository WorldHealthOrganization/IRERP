import { intialUserFormState } from '@/redux/initialStates';
import {
  setBankDetails,
  setEducationAndExpertise,
  setPersonalInformation,
  setProfesssionalInformation,
  setUserFormLoading,
} from '@/redux/slices/userform.slice';
import {
  BankDetails,
  EducationAndExpertise,
  ProfessionalInformation,
  TUser,
} from '@/validations/user.validation';
import cax from '@libs/cax';
import { Dispatch } from '@reduxjs/toolkit';
import { isNotEmptyArray } from '@utils/array.utils';
import spreadOnCondition from '@utils/spreadOnCondition';
import { UploadResponse } from '@utils/uploadFile';
import dayjs from 'dayjs';

const getBankDetailsData = async (data: TUser): Promise<BankDetails> => {
  const empty = intialUserFormState.bankDetails;
  if (!data?.has_bank_details) return { ...empty };
  const response = await cax().get('/profiles/bank-details/');
  const bank = response?.data?.data || {};
  return {
    add_bank_details: true,
    account_holder_name: bank.account_holder_name || '',
    bank_name: bank.bank_name || '',
    branch_name: bank.branch_name || '',
    account_number: bank.account_number || '',
    account_type: bank.account_type || '',
    pan_number: bank.pan_number || '',
  };
};

export const initializeCompleteProfileForm = async ({
  data,
  dispatch,
}: {
  data: TUser;
  dispatch: Dispatch;
}) => {
  try {
    await dispatch(setUserFormLoading(true));
    if (data) {
      const personalInfoData = {
        image: data?.image || '',
        date_of_birth: data?.date_of_birth
          ? dayjs(data?.date_of_birth).format('YYYY-MM-DD')
          : null,
        // : dayjs().subtract(18, 'year').toDate(),
        phone_number: data?.phone_number || '',
        nationality: data?.nationality || '',
        gender: data?.gender || '',
        temporary_address: {
          address_type: 'temporary',
          country: data?.address?.temporary?.country || '',
          state: data?.address?.temporary?.state || '',
          city: data?.address?.temporary?.city || '',
          street_address: data?.address?.temporary?.street_address || '',
        },
        ...spreadOnCondition(!!data?.address?.permanent, {
          permanent_address: {
            address_type: 'permanent',
            country: data?.address?.permanent?.country || '',
            state: data?.address?.permanent?.state || '',
            city: data?.address?.permanent?.city || '',
            street_address: data?.address?.permanent?.street_address || '',
          },
        }),
        is_different_address: !!data?.address?.permanent,
        government_id: data?.government_id?.[0] || null,
        file_signature: data?.file_signature?.[0] || null,
        first_name: data?.first_name || '',
        last_name: data?.last_name || '',
        middle_name: data?.middle_name || '',
      };

      const professionalInfoData = {
        is_affiliated_with_institution:
          data?.institutions && data?.institutions?.length > 0 ? 'yes' : 'no',
        institutions:
          data && data?.institutions?.length > 0
            ? data?.institutions?.map(
                (institute: ProfessionalInformation['institutions'][0]) => {
                  const i = {
                    ...institute,
                    degree: institute?.degree && String(institute?.degree),
                    institution: String(institute?.institution),
                  };
                  if (
                    institute?.working_status &&
                    !['faculty', 'student', 'administrative_staff'].includes(
                      institute?.working_status,
                    )
                  ) {
                    i.working_status = 'other';
                    i.current_status = institute?.working_status;
                  }
                  return i;
                },
              )
            : [],
      };

      const educationAndExpertiseData = {
        languages: data?.languages || [],
        publications: data?.publications || '',
        technical_expertise:
          data?.technical_expertise?.map((t: { id: ID }) => String(t.id)) || [],
        technical_expertise_other: data?.technical_expertise_other || '',
        orcid: data?.orcid || '',
        will_external_reviewer: !!data?.will_external_reviewer,
        educational_institutions: data?.educations?.map(
          (institute: EducationAndExpertise['educational_institutions'][0]) => {
            return {
              ...institute,
              files: isNotEmptyArray(institute?.files)
                ? (institute?.files as UploadResponse[])[0]
                : null,
              highest_degree: String(institute.highest_degree),
            };
          },
        ),
        trainings: data?.training_certificates?.map((training) => ({
          training_certificate: String(training.training_certificate),
          files: training?.files?.[0],
        })),
      };

      await dispatch(setPersonalInformation(personalInfoData));
      await dispatch(setProfesssionalInformation(professionalInfoData));
      await dispatch(setEducationAndExpertise(educationAndExpertiseData));
      await dispatch(setBankDetails(await getBankDetailsData(data)));
    }
  } catch (err) {
    console.error(err);
  } finally {
    await dispatch(setUserFormLoading(false));
  }
};
