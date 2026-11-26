import { IResponseError } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import {
  InstitutionalProfile,
  institutionalProfileSchema,
} from '@/validations/irc.validation';
import { redinessScoreQueryOption } from '@configs/queries/redinessScoreQueryOption';
import { IWithFormOptions } from '@hocs/withForm/withForm.types';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import { createFormActions } from '@mantine/form';
import { Dispatch } from '@reduxjs/toolkit';
import toastError from '@utils/toastError';
import trycatch from '@utils/trycatch';
import { UploadResponse } from '@utils/uploadFile';
import { AxiosError } from 'axios';
import { ZodError } from 'zod';
import formNavigator from './formNavigator';
import { refetchIrcAndUpdateReduxStore } from './utils';

export function extractIRCProfileInitialValues(
  irc: IRC,
): InstitutionalProfile | null {
  if (irc) {
    const initialData = {
      irc_id: irc?.id,
      is_new_irc: irc?.is_new_irc ?? false,
      ...(irc?.authority_letter && Array.isArray(irc.authority_letter)
        ? { authority_letter: irc?.authority_letter[0] }
        : { authority_letter: irc.authority_letter }),
      ...(irc?.irc_registration_document &&
      Array.isArray(irc.irc_registration_document)
        ? { irc_registration_document: irc?.irc_registration_document[0] }
        : { irc_registration_document: irc.irc_registration_document }),
      institute_nature: irc?.institution?.institute_nature ?? 'public',
      ...(irc?.institution
        ? {
            institution: String(irc?.institution?.id),
            institute_type: irc?.institution?.institute_type
              ? String(irc?.institution?.institute_type)
              : null,
          }
        : { institution: '', institute_type: '' }),
      website: irc?.institution?.website ?? '',
    } as InstitutionalProfile;
    return initialData;
  }

  return null;
}

export async function ircProfileSubmitBaseHandler(
  data: Partial<InstitutionalProfile>,
  _options: { dispatch: Dispatch },
) {
  const body = { ...data };
  // @ts-expect-error ignore
  body.authority_letter = body?.authority_letter?.id
    ? [(body?.authority_letter as UploadResponse)?.id]
    : [];
  // @ts-expect-error ignore
  body.irc_registration_document = body?.irc_registration_document?.id
    ? [(body?.irc_registration_document as UploadResponse)?.id]
    : [];

  const ircProfileData: Record<string, unknown> = {};
  const institutionData: Record<string, unknown> = {};
  Object.entries(body).forEach(([key, value]) => {
    if (
      ['authority_letter', 'irc_registration_document', 'institution'].includes(
        key,
      )
    ) {
      ircProfileData[key] = value;
    } else {
      institutionData[key] = value;
    }
  });
  const irc = body?.irc_id
    ? await cax().patch(`/irc/${body?.irc_id}/`, ircProfileData)
    : await cax().post(`/irc/`, ircProfileData);
  if (irc) {
    queryClient.refetchQueries(redinessScoreQueryOption(irc?.data?.data?.id));
  }

  if (institutionData) {
    await cax().patch(
      `/institutions/${ircProfileData.institution}/`,
      institutionData,
    );
  }
}

export const submitHandler: IWithFormOptions<InstitutionalProfile>['customSubmitHandler'] =
  async (data, { navigate, params, searchParams, dispatch }) => {
    try {
      await ircProfileSubmitBaseHandler(data, { dispatch });

      await refetchIrcAndUpdateReduxStore({
        ircId: data?.irc_id as ID,
        dispatch,
      });
    } catch (error) {
      if (error instanceof AxiosError) {
        toastError(error.response?.data as IResponseError);
      }
    } finally {
      formNavigator(navigate, {
        searchParams,
        nextStep: 'irc-details',
        type: params.type,
        ircId: data?.irc_id as ID,
      });
    }
  };

export async function ircProfileSubmitHandlerFormSaveChanges(
  data: Partial<InstitutionalProfile>,
  _options: { dispatch: Dispatch },
) {
  const [, error] = await trycatch(async () => {
    institutionalProfileSchema({}).parse(data);
    await ircProfileSubmitBaseHandler(data, _options);
    await refetchIrcAndUpdateReduxStore({
      ircId: data?.irc_id as ID,
      dispatch: _options.dispatch,
    });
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
          createFormActions('ircProfileForm')?.setFieldError(
            err?.path?.join('.'),
            err?.message,
          );

          toastError({
            error: err?.message,
          });
        },
      );
    }
    return [false, error];
  }
  return [true, null];
}
