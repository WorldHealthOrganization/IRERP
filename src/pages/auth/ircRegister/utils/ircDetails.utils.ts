import { IResponseError } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import { Institution } from '@/validations/institution.validation';
import {
  ContactPerson,
  ircDetailSchema,
  IrcDetailsType,
} from '@/validations/irc.validation';
import { IWithFormOptions } from '@hocs/withForm/withForm.types';
import cax from '@libs/cax';
import { createFormActions } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { Dispatch } from '@reduxjs/toolkit';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import spreadOnCondition from '@utils/spreadOnCondition';
import toastError from '@utils/toastError';
import trycatch from '@utils/trycatch';
import { AxiosError } from 'axios';
import { NavigateFunction, Params } from 'react-router-dom';
import { ZodError } from 'zod';
import formNavigator from './formNavigator';
import { refetchIrcAndUpdateReduxStore } from './utils';

export const extractIrcDetails = (
  irc: IRC,
  institution?: Institution,
): IrcDetailsType | null => {
  if (irc) {
    const initialValue = {
      ircID: irc?.id,
      institution: institution,
      address_id: irc?.address?.id,
      juridiction_scope: irc?.juridiction_scope || '',
      juridiction_department_name: irc?.juridiction_department_name || '',
      juridiction_department_url: irc.juridiction_department_url || '',
      scope_non_intervention: irc?.scope_non_intervention ?? undefined,
      scope_intervention: irc?.scope_intervention ?? undefined,
      name: irc?.name || '',
      estd_year: irc?.estd_year || '',
      committee: String(irc?.committee || ''),
      is_accredited: irc?.is_accredited ?? false,
      accrediations:
        irc?.accreditation?.map((accrediation) => ({
          year: accrediation.year || '',
          accrediting_agency: String(accrediation.accrediting_agency || ''),
        })) || [],
      is_irc_located_outside_institute: !!irc?.is_irc_located_outside_institute,
      ...spreadOnCondition(!!irc?.is_irc_located_outside_institute, {
        country: irc?.address?.country,
        city: irc?.address?.city,
        state: irc?.address?.state,
        street_address: irc?.address?.street_address,
      }),
      room_no: irc?.room_no || '',
      director: {
        institution: (irc?.institution?.id as ID) || (institution?.id as ID),
        first_name: irc?.director?.first_name || '',
        middle_name: irc?.director?.middle_name || '',
        last_name: irc?.director?.last_name || '',
        honorific: irc?.director?.honorific || '',
        email: irc?.director?.email || '',
        phone: irc?.director?.phone || '',
        is_same_contact_person: !!irc?.director?.is_same_contact_person,
      },
      is_primary_contact_same_with_hod:
        irc?.director?.is_same_contact_person === false ? false : true,
      ...spreadOnCondition(!irc?.director?.is_same_contact_person, {
        contact_person: {
          institution: (irc?.institution?.id as ID) || (institution?.id as ID),
          first_name: irc?.contact_person?.first_name || '',
          middle_name: irc?.contact_person?.middle_name || '',
          last_name: irc?.contact_person?.last_name || '',
          honorific: irc?.contact_person?.honorific || '',
          email: irc?.contact_person?.email || '',
          phone: irc?.contact_person?.phone || '',
        },
      }),
    } as IrcDetailsType;
    return initialValue;
  }
  return null;
};

export async function ircDetailsSubmitBaseHandler(
  data: Partial<IrcDetailsType>,
  _options?: {
    navigate: NavigateFunction;
    params: Params;
    dispatch: Dispatch;
  },
) {
  const body = {
    name: data.name,
    estd_year: data.estd_year || null,
    juridiction_scope: data.juridiction_scope,
    ...spreadOnCondition(data.juridiction_scope === 'department', {
      juridiction_department_name:
        'juridiction_department_name' in data
          ? data?.juridiction_department_name
          : '',
      juridiction_department_url:
        'juridiction_department_url' in data
          ? data?.juridiction_department_url
          : '',
    }),
    is_accredited: data.is_accredited,
    is_irc_located_outside_institute: !!data.is_irc_located_outside_institute,
    room_no: data.room_no,
    committee: data.committee,
    scope_non_intervention:
      'scope_non_intervention' in data ? data.scope_non_intervention : false,
    scope_intervention:
      'scope_intervention' in data ? data.scope_intervention : false,
  };
  await cax().patch(`/irc/${data.ircID}/`, body);

  if (
    data.is_accredited &&
    Array.isArray(data.accrediations) &&
    data.accrediations?.length > 0
  ) {
    const accreditations = data.accrediations
      .filter(
        (element) =>
          Boolean(element?.accrediting_agency) && Boolean(element?.year),
      )
      .map((element) => ({ ...element, irc: data.ircID }));

    await cax().post(`/irc/accrediting-agencies/`, accreditations);
  }
  const ircAddress = {
    irc: data.ircID,
    country: !data?.is_irc_located_outside_institute
      ? data.institution?.country
      : data?.country,
    city: !data?.is_irc_located_outside_institute
      ? data.institution?.city
      : data?.city,
    state: !data?.is_irc_located_outside_institute
      ? data.institution?.state
      : data?.state,
    street_address: !data?.is_irc_located_outside_institute
      ? data.institution?.street
      : data?.street_address,
  };

  if ('address_id' in data && data.address_id)
    await cax().patch(`/irc/address/${data.address_id}/`, ircAddress);
  else await cax().post(`/irc/address/`, ircAddress);

  const directorData = {
    ...data.director,
    type: 'director',
    institution: data?.institution?.id,
    irc: data.ircID,
    ...(data.is_primary_contact_same_with_hod
      ? {
          is_same_contact_person: true,
        }
      : {
          is_same_contact_person: false,
        }),
  };
  const contactPersonData = {
    type: 'contact_person',
    irc: data.ircID,
    ...((data.is_primary_contact_same_with_hod
      ? data.director
      : 'contact_person' in data
        ? data.contact_person
        : {}) as ContactPerson),
    institution: data?.institution?.id,
  };
  await cax().post(`institution/persons/`, [
    directorData,
    ...(spreadOnCondition('contact_person' in data, [
      contactPersonData,
    ]) as ContactPerson[]),
  ]);
}

export const ircDetailsSubmitHandler: IWithFormOptions<IrcDetailsType>['customSubmitHandler'] =
  async (data, { navigate, params, dispatch, searchParams }) => {
    const ircId = data.ircID;
    if (!ircId)
      return notifications.show({
        title: 'Error',
        message: 'Something went wrong',
        color: 'red',
      });
    try {
      await ircDetailsSubmitBaseHandler(data, { navigate, params, dispatch });
    } catch (error) {
      if (error instanceof AxiosError) {
        toastError(error.response?.data as IResponseError);
      }
    } finally {
      refetchIrcAndUpdateReduxStore({ ircId, dispatch });
      formNavigator(navigate, {
        type: params.type,
        searchParams,
        nextStep: 'research-profile',
        ircId: data.ircID as string,
      });
    }
  };

export async function ircDetailsSubmitHandlerForSaveChanges(
  data: Partial<IrcDetailsType>,
  _options?: {
    navigate: NavigateFunction;
    params: Params;
    dispatch: Dispatch;
  },
) {
  const [, error] = await trycatch(async () => {
    ircDetailSchema.parse(data);
    await ircDetailsSubmitBaseHandler(data, _options);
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
          createFormActions('ircDetailsForm')?.setFieldError(
            err?.path?.join('.'),
            err?.message,
          );
          if (import.meta.env.DEV)
            toastError({
              [normalizeSnakeCase(err?.path[err?.path?.length - 1])]:
                err?.message,
            });
        },
      );
    }
    return [false, error];
  }
  return [true, null];
}
