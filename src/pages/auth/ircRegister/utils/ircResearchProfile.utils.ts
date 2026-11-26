import { type IResponseError } from '@/interface/api.interface';
import { type IRC } from '@/interface/irc.interface';
import {
  ircResearchSchema,
  type ircResearch,
} from '@/validations/irc.validation';
import { type IWithFormOptions } from '@hocs/withForm/withForm.types';
import cax from '@libs/cax';
import { createFormActions } from '@mantine/form';
import { type Dispatch } from '@reduxjs/toolkit';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import toastError from '@utils/toastError';
import trycatch from '@utils/trycatch';
import { UploadResponse } from '@utils/uploadFile';
import { AxiosError } from 'axios';
import { NavigateFunction, Params } from 'react-router-dom';
import { ZodError } from 'zod';
import formNavigator from './formNavigator';

export const extractIrcResearchProfile = (irc: IRC): ircResearch | null => {
  if (irc) {
    const initialValue = {
      irc: irc.id,
      id: irc?.research_info?.[0]?.id,
      has_engaged_in_research: irc?.research_info?.[0]?.has_engaged_in_research
        ? 'true'
        : 'false',
      institution:
        irc?.research_info?.[0]?.institution ||
        irc?.institution?.id ||
        undefined,
      is_teaching_facility:
        irc?.research_info?.[0]?.is_teaching_facility ?? undefined,
      engaged_faculty_member:
        irc?.research_info?.[0]?.engaged_faculty_member ?? null,
      ethics_trained_members:
        irc?.research_info?.[0]?.ethics_trained_members ?? null,
      phd_holders: irc?.research_info?.[0]?.phd_holders ?? null,
      student_research_project:
        irc?.research_info?.[0]?.student_research_project ?? null,
      non_student_research_project:
        irc?.research_info?.[0]?.non_student_research_project ?? null,
      research_documents:
        irc?.research_info?.[0]?.research_documents?.[0] || undefined,
      avg_research_budget:
        irc?.research_info?.[0]?.avg_research_budget || undefined,
      research_types: irc?.research_info?.[0]?.research_types || undefined,
      research_type_detail:
        irc?.research_info?.[0]?.research_type_detail || undefined,
    } as ircResearch;

    return initialValue;
  }
  return null;
};

export const transformResearchProfileData: IWithFormOptions<ircResearch>['transformData'] =
  async (data) => {
    const ircResearchData = {
      ...data,
      id: data.id,
      irc: data.irc,
      institution: data.institution,
      has_engaged_in_research:
        data.has_engaged_in_research === 'true' ? true : false,
      engaged_faculty_member: data.engaged_faculty_member || null,
      non_student_research_project: data.non_student_research_project || null,
      phd_holders: data.phd_holders || null,
      ethics_trained_members: data.ethics_trained_members || null,
      student_research_project: data.student_research_project || null,
      research_documents: (data.research_documents as UploadResponse)?.id
        ? [(data.research_documents as UploadResponse)?.id]
        : [],
    };

    return ircResearchData;
  };

export async function ircResearchProfileSubmitBaseHandler(
  data: Partial<ircResearch>,
  _options?: { dispatch: Dispatch; navigate: NavigateFunction; params: Params },
) {
  // @ts-expect-error fix later
  const transformedData = await transformResearchProfileData?.(data, _options);
  if ('id' in data && data.id) {
    await cax().patch(
      `/institution/research-overview/${data.id}/`,
      transformedData,
    );
  } else {
    await cax().post('/institution/research-overview/', transformedData);
  }
}

export const ircResearchProfileSubmitHandler: IWithFormOptions<ircResearch>['customSubmitHandler'] =
  async (data, { navigate, params, searchParams }) => {
    try {
      ircResearchProfileSubmitBaseHandler(data);
    } catch (error) {
      if (error instanceof AxiosError) {
        toastError(error.response?.data as IResponseError);
      }
    } finally {
      formNavigator(navigate, {
        searchParams,
        type: params.type,
        nextStep: 'membership',
        ircId: data.irc as ID,
      });
    }
  };

export async function ircResearchProfileSubmitHandlerForSaveChanges(
  data: Partial<ircResearch>,
  _options?: {
    navigate: NavigateFunction;
    params: Params;
    dispatch: Dispatch;
  },
) {
  const [, error] = await trycatch(async () => {
    ircResearchSchema().parse(data);
    await ircResearchProfileSubmitBaseHandler(data, _options);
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
          createFormActions('ircResearchProfileForm')?.setFieldError(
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
