import useFetch from '@hooks/useFetch';
import { Flex, Loader } from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import React, { useEffect, useState } from 'react';
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';

import { IResponse } from '@/interface/api.interface';
import spreadOnCondition from '@utils/spreadOnCondition';
import toastError from '@utils/toastError';
import { useDispatch } from 'react-redux';
import { z } from 'zod';
import FormComponent from './FormComponent';
import {
  CommonOptions,
  ElementProps,
  IWithFormOptions,
  PropsWithForm,
} from './withForm.types';

export default function withForm<
  T extends Record<string, unknown>,
  U = unknown,
>({
  formMode = 'create',
  url,
  mode = 'uncontrolled',
  validationSchema,
  submitButton,
  formHeader,
  formFooter,
  containerProps,
  transformData,
  transformEditData,
  customSubmitHandler,
  validateInputOnBlur = true,
  postSubmissionOptions,
  actionButtonsProps,
  initialValues,
  // * added for redux
  onValuesChange,
  ...rest
}: IWithFormOptions<T>) {
  return (component: {
    Component: React.FC<PropsWithForm<T, U>>;
  }): React.FC<Record<string, unknown>> => {
    return ({
      mode: submitMode,
      id,
      onSubmit,
      submitMethod = 'patch',
      getUrl = undefined,
      disableGet = false,
      submitUrl = undefined,
      ...extraFields
    }: ElementProps) => {
      const params = useParams();
      const location = useLocation();
      const dispatch = useDispatch();
      const navigate = useNavigate();
      const [searchParams] = useSearchParams();
      const [formState, setFormState] = useState<unknown>(null);
      const [submitter, setSubmitter] = useState<HTMLElement | null>(null);

      const commonOptions: CommonOptions = {
        dispatch,
        navigate,
        params,
        searchParams,
        location,
      };

      const editData = useFetch<'get', IResponse<T>>(
        getUrl ? getUrl : `${url}${id ? `/${id}` : ''}`,
        'get',
        {
          enabled: submitMode === 'edit' && !disableGet,
          retry: false,
        },
      );

      const formValidationSchema =
        typeof validationSchema === 'function'
          ? validationSchema(commonOptions)
          : validationSchema;

      const form = useForm<T>({
        mode,
        initialValues: (initialValues as T) || {},
        ...spreadOnCondition(!!validationSchema, {
          validate: zodResolver(formValidationSchema as z.ZodSchema<T>),
        }),
        validateInputOnBlur,
        onValuesChange(values, previous) {
          try {
            onValuesChange?.(values, previous, dispatch);
          } catch (_err) {
            console.error(_err);
          }
        },
        ...rest,
      });

      const formMutate = useFetch<
        'post' | 'patch',
        Partial<T>,
        Partial<T> & Record<string, unknown>
      >(
        submitUrl
          ? submitUrl
          : url + (submitMode === 'edit' ? (id !== '' ? `/${id}` : '') : ''),
        submitMode === 'edit' ? submitMethod : 'post',
        {
          withId: true,
          onSuccess: (data) => {
            postSubmissionOptions?.onSuccess?.(data, {
              submitter,
              ...commonOptions,
            });
            onSubmit?.();
          },
          onError: (data) => {
            if (import.meta.env.DEV && data?.error) toastError(data.error);
            postSubmissionOptions?.onError?.(data, {
              submitter,
              ...commonOptions,
            });
          },
        },
      );

      useEffect(() => {
        if (
          !disableGet &&
          submitMode === 'edit' &&
          editData.isFetched &&
          (editData.data as IResponse<T>)?.data
        ) {
          let data;
          if (transformEditData) {
            data = transformEditData((editData?.data as IResponse<T>)?.data);
          } else {
            data = (editData?.data as IResponse<T>)?.data;
          }
          if (data) {
            form.setValues({
              ...(data as Partial<T>),
            });
          }
        }
      }, [
        transformEditData,
        (editData.data as IResponse<T>)?.data,
        editData.isFetched,
        submitMode,
        disableGet,
      ]);

      return editData.isLoading && !form.initialized ? (
        <Flex align="center" justify="center" w="100%" h="100%">
          <Loader />
        </Flex>
      ) : (
        <FormComponent<T, U>
          url={url}
          formMode={formMode}
          mode={mode}
          form={form}
          formMutate={formMutate}
          component={component}
          formHeader={formHeader}
          containerProps={containerProps}
          submitButton={submitButton}
          formFooter={formFooter}
          transformData={transformData}
          customSubmitHandler={customSubmitHandler}
          actionButtonsProps={actionButtonsProps}
          formState={formState}
          setFormState={setFormState}
          setSubmitter={setSubmitter}
          {...extraFields}
        />
      );
    };
  };
}
