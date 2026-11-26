import { IResponseError } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import { initialIrcFormState } from '@/redux/initialStates';
import { AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE } from '@/route-names';
import { IrcDocument, ircDocumentSchema } from '@/validations/irc.validation';
import { TFile } from '@/validations/misc.validation';
import { IWithFormOptions } from '@hocs/withForm/withForm.types';
import cax from '@libs/cax';
import { createFormActions } from '@mantine/form';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { Dispatch } from '@reduxjs/toolkit';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { deepCopy } from '@utils/objectUtils';
import { createRoutePath } from '@utils/route.utils';
import toastError from '@utils/toastError';
import trycatch from '@utils/trycatch';
import { UploadResponse } from '@utils/uploadFile';
import { AxiosError } from 'axios';
import { produce } from 'immer';
import { NavigateFunction, Params } from 'react-router-dom';
import { ZodError } from 'zod';
import IrcSubmissionModal from '../ircDocument/ircSubmissionModal';
import { refetchIrcAndUpdateReduxStore } from './utils';

export const extractIrcSupportingDocuments = (
  irc: IRC,
  renewal: IrcDocument['renewal'],
): IrcDocument | null => {
  if (irc) {
    const initialValue = deepCopy(
      initialIrcFormState.ircSupportingDocumentsForm,
    );
    initialValue.id = irc?.supporting_document?.id;
    initialValue.current_form_type = irc?.under_renewal
      ? 'renewal'
      : 'register';
    initialValue.irc = irc?.id;
    initialValue.commitment_letter = Array.isArray(
      irc?.supporting_document?.commitment_letter,
    )
      ? irc?.supporting_document?.commitment_letter?.[0]
      : irc?.supporting_document?.commitment_letter;

    initialValue.office_photos = Array.isArray(
      irc?.supporting_document?.office_photos,
    )
      ? irc?.supporting_document?.office_photos
      : [];

    initialValue.meeting_room_photos = Array.isArray(
      irc?.supporting_document?.meeting_room_photos,
    )
      ? irc?.supporting_document?.meeting_room_photos
      : [];

    initialValue.storage_facility_photos = Array.isArray(
      irc?.supporting_document?.storage_facility_photos,
    )
      ? irc?.supporting_document?.storage_facility_photos
      : [];

    initialValue.payment_proof = Array.isArray(
      irc?.supporting_document?.payment_proof,
    )
      ? irc?.supporting_document?.payment_proof
      : [];

    initialValue.currency = irc?.supporting_document?.currency || 'NPR';

    initialValue.paid_amount = `${irc?.supporting_document?.currency?.toUpperCase() || 'NPR'}_${(irc?.supporting_document?.paid_amount as unknown as string)?.split('.')[0] || 0}`;

    initialValue.submission_notes = irc?.supporting_document?.submission_notes;
    initialValue.renewal = renewal;
    return initialValue;
  }

  return null;
};

// @ts-expect-error fix later
export const transformSupportingDocumentEditData: IWithFormOptions<IrcDocument>['transformEditData'] =
  async (data) => {
    const newData = produce(data, (draft) => {
      if (
        Array.isArray(data.commitment_letter) &&
        data.commitment_letter.length > 0
      ) {
        draft.commitment_letter = {
          title: (data.commitment_letter[0] as TFile)?.title,
          id: (data.commitment_letter[0] as TFile)?.id,
          file: (data.commitment_letter[0] as TFile)?.file,
        };
      }
      if (
        Array.isArray(data.payment_proof) &&
        data.payment_proof.length === 1 &&
        [...___ACCEPTED_FILE_EXTENSIONS__].some((ext) =>
          (data?.payment_proof as TFile[])[0]?.file?.endsWith(
            ext.split('.').pop()?.toString() as string,
          ),
        )
      ) {
        draft.payment_proof = {
          title: (data.payment_proof[0] as TFile)?.title,
          id: (data.payment_proof[0] as TFile)?.id,
          file: (data.payment_proof[0] as TFile)?.file,
        };
      }
      draft.paid_amount = `${data?.currency?.toUpperCase() || 'NPR'}_${parseInt(data?.paid_amount?.toString() || '')}`;
    });
    return newData;
  };

export const transformSupportingDocumentData: IWithFormOptions<IrcDocument>['transformData'] =
  async (data) => {
    const paidAmount = (data?.paid_amount as string)?.split('_');
    return {
      ...data,
      irc: data?.irc,
      paid_amount: Number(paidAmount?.[1]) || 0,
      currency: paidAmount?.[0] || 'NPR',
      submission_notes: data?.submission_notes,
      commitment_letter: (data.commitment_letter as UploadResponse)?.id
        ? [(data.commitment_letter as UploadResponse)?.id]
        : [],
      office_photos: Array.isArray(data.office_photos)
        ? (data.office_photos as UploadResponse[]).map((item) => item.id)
        : data.office_photos?.id
          ? [data.office_photos.id]
          : [],
      meeting_room_photos: Array.isArray(data.meeting_room_photos)
        ? (data.meeting_room_photos as UploadResponse[]).map((item) => item.id)
        : data.meeting_room_photos?.id
          ? [data.meeting_room_photos.id]
          : [],

      storage_facility_photos: Array.isArray(data?.storage_facility_photos)
        ? (data?.storage_facility_photos as UploadResponse[]).map(
            (item) => item.id,
          )
        : data?.storage_facility_photos?.id
          ? [data?.storage_facility_photos.id]
          : [],

      payment_proof: Array.isArray(data?.payment_proof)
        ? (data?.payment_proof as UploadResponse[]).map((item) => item.id)
        : data?.payment_proof?.id
          ? [data?.payment_proof.id]
          : [],
    };
  };

export async function ircSupportingDocumentsSubmitBaseHandler(
  data: Partial<IrcDocument>,
  _options?: {
    navigate: NavigateFunction;
    params: Params;
    dispatch: Dispatch;
  },
) {
  if ('id' in data && data.id) {
    await cax().patch(`/irc/supporting-documents/${data.id}/`, data);
  } else {
    await cax().post('/irc/supporting-documents/', data);
  }
  if (data?.renewal?.renewal_id) {
    const commitmentLetters = Array.isArray(data?.renewal?.commitment_letter)
      ? data?.renewal?.commitment_letter?.map((item) => item.id)
      : (data.renewal?.commitment_letter as TFile)?.id
        ? [(data.renewal?.commitment_letter as TFile)?.id]
        : [];
    const paymentProofs = Array.isArray(data?.renewal?.payment_proof)
      ? data?.renewal?.payment_proof?.map((item) => item.id)
      : (data.renewal?.payment_proof as TFile)?.id
        ? [(data.renewal?.payment_proof as TFile)?.id]
        : [];
    await cax().patch(`/irc/renewals/${data?.renewal?.renewal_id}/`, {
      irc: data?.irc,
      commitment_letter: commitmentLetters,
      payment_proof: paymentProofs,
    });
  }
}

export const ircSupportingDocumentsSubmitHandler: IWithFormOptions<IrcDocument>['customSubmitHandler'] =
  async (data, { navigate, params, dispatch }) => {
    try {
      await ircSupportingDocumentsSubmitBaseHandler(data, {
        navigate,
        params,
        dispatch,
      });
      refetchIrcAndUpdateReduxStore({
        ircId: data?.irc as string,
        dispatch,
      }).then(() => {
        if (params.type === 'register' || params.type === 'onboard') {
          modals.open({
            modalId: 'irc-onboarding-submission',
            size: '40%',
            radius: 'md',
            withCloseButton: false,
            centered: true,
            children: <IrcSubmissionModal ircId={data?.irc as string} />,
          });
        } else {
          if (params.type === 'renew') {
            notifications.show({
              title: 'Success',
              message:
                'The IRC details for renewal has been updated successfully. You may now proceed to submit the renewal at any time by clicking the Submit Renewal button.',
              color: 'green',
            });
          }
          navigate(
            createRoutePath(
              {
                id: String(data?.irc),
                type: 'summary',
              },
              AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE,
            ),
          );
        }
      });
    } catch (error) {
      if (error instanceof AxiosError) {
        toastError(error.response?.data as IResponseError);
      } else {
        toastError({
          error: 'Something went wrong',
        });
      }
    }
  };

export async function ircSupportingDocumentsSubmitHandlerForSaveChanges(
  data: Partial<IrcDocument>,
  _options?: {
    navigate: NavigateFunction;
    params: Params;
    dispatch: Dispatch;
  },
) {
  const [, error] = await trycatch(async () => {
    ircDocumentSchema(_options?.params).parse(data);
    await ircSupportingDocumentsSubmitBaseHandler(data, _options);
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
          createFormActions('ircSupportingDocumentsForm')?.setFieldError(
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
