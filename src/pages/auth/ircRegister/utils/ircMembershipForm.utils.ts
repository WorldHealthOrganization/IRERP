import { IRC } from '@/interface/irc.interface';
import {
  IrcOrganogram,
  ircOrganogramSchema,
} from '@/validations/irc.validation';
import { IWithFormOptions } from '@hocs/withForm/withForm.types';
import cax from '@libs/cax';
import { createFormActions } from '@mantine/form';
import { Dispatch } from '@reduxjs/toolkit';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import toastError from '@utils/toastError';
import trycatch from '@utils/trycatch';
import { NavigateFunction, Params } from 'react-router-dom';
import { ZodError } from 'zod';

export default function extractOrganogram(irc: IRC): IrcOrganogram | null {
  if (irc) {
    const initialValue = {
      irc_id: irc?.id,
      institute_organogram: Array.isArray(irc?.institute_organogram)
        ? irc?.institute_organogram[0]
        : irc?.institute_organogram,
    } as IrcOrganogram;
    return initialValue;
  }
  return null;
}

export const transfromOrganogramFormData: IWithFormOptions<IrcOrganogram>['transformData'] =
  (data) => {
    const organogram = data.institute_organogram;
    if (organogram && !Array.isArray(organogram) && organogram.id) {
      return { institute_organogram: [organogram.id] };
    }
    return { institute_organogram: [] };
  };

export async function ircOrganogramSubmitBaseHander(
  data: Partial<IrcOrganogram>,
  options?: {
    navigate: NavigateFunction;
    params: Params;
    dispatch: Dispatch;
  },
) {
  const ircId = 'irc_id' in data && data.irc_id;
  if (!ircId) {
    toastError({
      error: 'Something went wrong',
    });
  }
  // @ts-expect-error fix later
  const body = transfromOrganogramFormData?.(data, options);
  await cax().patch(`/irc/${ircId}/`, body);
}

export async function ircOrganogramSubmitHandlerForSaveChange(
  data: Partial<IrcOrganogram>,
  options?: {
    navigate: NavigateFunction;
    params: Params;
    dispatch: Dispatch;
  },
) {
  const [, error] = await trycatch(async () => {
    ircOrganogramSchema({}).parse(data);
    await ircOrganogramSubmitBaseHander(data, options);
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
          createFormActions('ircOrganogram')?.setFieldError(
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
