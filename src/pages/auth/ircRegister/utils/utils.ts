import { IRC, IRCRenewal } from '@/interface/irc.interface';
import { IRCFormState } from '@/redux/initialStates';
import { setIrcLoading, setMyIrc } from '@/redux/slices/irc.slice';
import {
  setIrcDetailsForm,
  setIrcFormLoading,
  setIrcProfileForm,
  setIrcResearchProfileForm,
  setIrcSupportingDocumentsForm,
  setOrganogramForm,
} from '@/redux/slices/ircForm.slice';
import { AUTH_DASHBOARD } from '@/route-names';
import { Institution } from '@/validations/institution.validation';
import {
  InstitutionalProfile,
  institutionalProfileSchema,
  ircDetailSchema,
  IrcDetailsType,
  IrcDocument,
  ircDocumentSchema,
  IrcOrganogram,
  ircOrganogramSchema,
  ircResearch,
  ircResearchSchema,
} from '@/validations/irc.validation';
import { ircQueryOption } from '@hooks/useIrc';
import queryClient from '@libs/queryClient';
import { createFormActions } from '@mantine/form';
import { Dispatch } from '@reduxjs/toolkit';
import toastError from '@utils/toastError';
import trycatch from '@utils/trycatch';
import { NavigateFunction, Params } from 'react-router-dom';
import { ZodError } from 'zod';
import {
  extractIrcDetails,
  ircDetailsSubmitHandlerForSaveChanges,
} from './ircDetails.utils';
import extractOrganogram, {
  ircOrganogramSubmitHandlerForSaveChange,
} from './ircMembershipForm.utils';
import {
  extractIRCProfileInitialValues,
  ircProfileSubmitHandlerFormSaveChanges,
} from './ircProfile.utils';
import {
  extractIrcResearchProfile,
  ircResearchProfileSubmitHandlerForSaveChanges,
} from './ircResearchProfile.utils';
import {
  extractIrcSupportingDocuments,
  ircSupportingDocumentsSubmitHandlerForSaveChanges,
  transformSupportingDocumentData,
} from './ircSupportingDocumentsForm.utils';

export async function refetchIrcAndUpdateReduxStore({
  ircId,
  dispatch,
}: {
  ircId: ID;
  dispatch: Dispatch;
}) {
  try {
    await dispatch(setIrcFormLoading(true));
    await dispatch(setIrcLoading(true));
    queryClient.refetchQueries({ stale: true });
    const result = await queryClient.ensureQueryData(ircQueryOption(ircId));

    if (result.data.id) {
      await dispatch(setMyIrc(result.data));
    }
  } finally {
    await dispatch(setIrcLoading(false));
    await dispatch(setIrcFormLoading(false));
  }
}

export enum ircFormRoutes {
  IRC_PROFILE = 'institutional-profile',
  IRC_DETAILS = 'irc-details',
  IRC_RESEARCH_PROFILE = 'research-profile',
  IRC_MEMBERSHIP = 'irc-membership',
  IRC_SUPPORTING_DOCUMENTS = 'supporting-documents',
}

export async function formSubmitter<
  T extends
    | Partial<InstitutionalProfile>
    | Partial<IrcDetailsType>
    | Partial<ircResearch>
    | Partial<IrcOrganogram>,
>({
  page,
  data,
  options,
}: {
  page: ircFormRoutes;
  data: T;
  options: {
    navigate: NavigateFunction;
    params: Params;
    event?: React.FormEvent<HTMLFormElement | HTMLButtonElement>;
    dispatch: Dispatch;
  };
}) {
  let submitted = false;
  if (data) {
    switch (page) {
      case ircFormRoutes.IRC_PROFILE: {
        const response = await ircProfileSubmitHandlerFormSaveChanges?.(
          data as Partial<InstitutionalProfile>,
          options,
        );
        submitted = !response[1];
        break;
      }
      case ircFormRoutes.IRC_DETAILS: {
        const response = await ircDetailsSubmitHandlerForSaveChanges?.(
          data as Partial<IrcDetailsType>,
          options,
        );
        submitted = !response[1];
        break;
      }
      case ircFormRoutes.IRC_RESEARCH_PROFILE: {
        const response = await ircResearchProfileSubmitHandlerForSaveChanges?.(
          data as Partial<ircResearch>,
          options,
        );
        submitted = !response[1];
        break;
      }
      case ircFormRoutes.IRC_MEMBERSHIP: {
        const response = await ircOrganogramSubmitHandlerForSaveChange?.(
          data as Partial<IrcOrganogram>,
          options,
        );
        submitted = !response[1];
        break;
      }
      case ircFormRoutes.IRC_SUPPORTING_DOCUMENTS: {
        const response = await supportingDocumentSubmitHandler?.(
          data as Partial<IrcDocument>,
          options,
        );
        submitted = !response[1];
        break;
      }
      default: {
        submitted = false;
        break;
      }
    }
  }
  return submitted;
}

async function supportingDocumentSubmitHandler(
  data: Partial<IrcDocument>,
  options?: { navigate: NavigateFunction; params: Params; dispatch: Dispatch },
) {
  // @ts-expect-error fix later
  const transformedData = await transformSupportingDocumentData?.(data);
  const response = await ircSupportingDocumentsSubmitHandlerForSaveChanges?.(
    transformedData as Partial<IrcDocument>,
    options,
  );
  return response;
}

const ircProfileForm = createFormActions('ircProfileForm');
const ircDetailsForm = createFormActions('ircDetailsForm');
const ircResearchProfileForm = createFormActions('ircResearchProfileForm');
const ircMembershipForm = createFormActions('ircOrganogram');
const ircSupportingDocumentsForm = createFormActions(
  'ircSupportingDocumentsForm',
);

export async function handleSaveChangesIRCForm(
  ircFormData: IRCFormState,
  dispatch: Dispatch,
  navigate: NavigateFunction,
  params?: Params,
  irc?: IRC,
) {
  const ircProfileData = ircFormData?.ircProfileForm;
  const ircDetailsData = ircFormData?.ircDetailsForm;
  const ircResearchData = ircFormData?.ircResearchProfileForm;
  const ircOrganogram = ircFormData?.ircOrganogram;
  const ircSupportingDocumentsData = ircFormData?.ircSupportingDocumentsForm;

  const [_, error] = await trycatch(async () => {
    institutionalProfileSchema({ params }).parse(ircProfileData);
    ircDetailSchema.parse(ircDetailsData);
    ircResearchSchema(params).parse(ircResearchData);
    ircOrganogramSchema({ params }).parse(ircOrganogram);
    ircDocumentSchema(params).parse({
      ...ircSupportingDocumentsData,
      current_form_type: irc?.under_renewal
        ? 'renewal'
        : irc?.is_new_irc
          ? 'register'
          : 'onboard',
    });

    await ircProfileSubmitHandlerFormSaveChanges?.(
      ircProfileData as Partial<InstitutionalProfile>,
      {
        dispatch: dispatch,
      },
    );

    await ircDetailsSubmitHandlerForSaveChanges?.(
      ircDetailsData as Partial<IrcDetailsType>,
    );

    await ircResearchProfileSubmitHandlerForSaveChanges?.(
      ircResearchData as Partial<ircResearch>,
    );

    await ircOrganogramSubmitHandlerForSaveChange?.(
      ircOrganogram as Partial<IrcOrganogram>,
    );

    await supportingDocumentSubmitHandler?.(
      ircSupportingDocumentsData as Partial<IrcDocument>,
    );
  });

  if (error) {
    if (error instanceof ZodError) {
      JSON.parse(error?.message)?.forEach(
        (err: {
          code: string;
          expected: string;
          received: string;
          path: string[];
          message: string;
        }) => {
          ircProfileForm?.setFieldError(err?.path?.join('.'), err?.message);
          ircDetailsForm?.setFieldError(err?.path?.join('.'), err?.message);
          ircResearchProfileForm?.setFieldError(
            err?.path?.join('.'),
            err?.message,
          );
          ircMembershipForm?.setFieldError(err?.path?.join('.'), err?.message);
          ircSupportingDocumentsForm?.setFieldError(
            err?.path?.join('.'),
            err?.message,
          );
          if (import.meta.env.DEV)
            toastError({
              error: err?.message,
            });
        },
      );
    }
    return false;
  } else {
    navigate(AUTH_DASHBOARD);
    return true;
  }
}

export async function initializeIrcFormState({
  irc,
  institution,
  currentRenewal,
  dispatch,
}: {
  irc: IRC | null;
  institution: Institution;
  currentRenewal: IRCRenewal | null;
  dispatch: Dispatch;
}) {
  try {
    await dispatch(setIrcFormLoading(true));
    if (irc && irc?.id) {
      const institutionalProfileData = extractIRCProfileInitialValues(irc);
      if (institutionalProfileData) {
        await dispatch(setIrcProfileForm(institutionalProfileData));
      }
      const ircDetailsData = extractIrcDetails(irc, institution);
      if (ircDetailsData) {
        await dispatch(setIrcDetailsForm(ircDetailsData));
      }
      const ircOrganogramData = extractOrganogram(irc);
      if (ircOrganogramData) {
        await dispatch(setOrganogramForm(ircOrganogramData));
      }
      const ircSupportingDocumentsData = extractIrcSupportingDocuments(irc, {
        commitment_letter: currentRenewal?.commitment_letter || null,
        payment_proof: currentRenewal?.payment_proof || null,
        renewal_id: currentRenewal?.id || null,
      });
      if (ircSupportingDocumentsData) {
        await dispatch(
          setIrcSupportingDocumentsForm(ircSupportingDocumentsData),
        );
      }
      const ircResearchProfileData = extractIrcResearchProfile(irc);
      if (ircResearchProfileData) {
        await dispatch(setIrcResearchProfileForm(ircResearchProfileData));
      }
    }
  } catch (error) {
    console.error(error);
  } finally {
    await dispatch(setIrcFormLoading(false));
  }
}

export const ircFormRouteAndFormMap = ({
  ircFormData,
  formStep,
}: {
  ircFormData: IRCFormState;
  formStep: ircFormRoutes;
}): {
  form: ReturnType<typeof createFormActions>;
  data:
    | Partial<InstitutionalProfile>
    | Partial<IrcDetailsType>
    | Partial<ircResearch>
    | Partial<IrcOrganogram>
    | Partial<IrcDocument>;
} => {
  switch (formStep) {
    case ircFormRoutes.IRC_PROFILE:
      return {
        form: createFormActions('ircProfileForm'),
        data: ircFormData?.ircProfileForm,
      };
      break;
    case ircFormRoutes.IRC_DETAILS:
      return {
        form: createFormActions('ircDetailsForm'),
        data: ircFormData?.ircDetailsForm,
      };
      break;
    case ircFormRoutes.IRC_RESEARCH_PROFILE:
      return {
        form: createFormActions('ircResearchProfileForm'),
        data: ircFormData?.ircResearchProfileForm,
      };
      break;
    case ircFormRoutes.IRC_MEMBERSHIP:
      return {
        form: createFormActions('ircOrganogram'),
        data: ircFormData?.ircOrganogram,
      };
      break;
    case ircFormRoutes.IRC_SUPPORTING_DOCUMENTS:
      return {
        form: createFormActions('ircSupportingDocumentsForm'),
        data: ircFormData?.ircSupportingDocumentsForm,
      };
      break;
    default:
      return {
        form: createFormActions('ircProfileForm'),
        data: ircFormData?.ircProfileForm,
      };
      break;
  }
};
