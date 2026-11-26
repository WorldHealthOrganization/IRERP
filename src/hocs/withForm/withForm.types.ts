import { IResponse } from '@/interface/api.interface';
import { AppDispatch } from '@/redux/store';
import { ButtonProps, ContainerProps, FlexProps } from '@mantine/core';
import { UseFormInput, UseFormReturnType } from '@mantine/form';
import { Dispatch } from '@reduxjs/toolkit';
import { UseMutationResult } from '@tanstack/react-query';
import { Location, NavigateFunction, Params } from 'react-router-dom';
import { z } from 'zod';

export interface CommonOptions {
  params: Params;
  searchParams: URLSearchParams;
  navigate: NavigateFunction;
  dispatch: Dispatch;
  location: Location;
}

export interface PostSubmissionFunctionOptions extends CommonOptions {
  submitter: HTMLElement | null;
}

export type PostSubmissionFunction<T> = (
  data: IResponse<T>,
  options: PostSubmissionFunctionOptions,
) => void;

export interface ISubmitOptions extends CommonOptions {
  event: React.FormEvent<HTMLFormElement | HTMLButtonElement>;
}

export interface IWithFormOptions<T> extends Partial<
  Omit<UseFormInput<T>, 'onValuesChange'>
> {
  url: string;
  // Output must be the form values; input may differ (preprocess/transform)
  validationSchema?:
    z.ZodType<T, unknown> | ((options: CommonOptions) => z.ZodType<T, unknown>);
  transformData?: <TD = Partial<T>>(
    data: T,
    options: ISubmitOptions,
  ) => Promise<TD> | TD | unknown;
  transformEditData?: (data: Partial<T>) => {
    [key: string]: unknown;
  };
  customSubmitHandler?: (
    data: Partial<T> & Record<string, unknown>,
    options: ISubmitOptions,
  ) => void;
  submitButton?: {
    tKey?: string;
    custom?: boolean;
  };
  formHeader?: React.ReactElement;
  formFooter?: React.ReactElement;
  containerProps?: ContainerProps;
  postSubmissionOptions?: {
    onSuccess: PostSubmissionFunction<Partial<T> & Record<string, unknown>>;
    onError?: PostSubmissionFunction<Partial<T> & Record<string, unknown>>;
  };
  actionButtonsProps?: {
    containerProps?: FlexProps;
    submitButtonProps?: ButtonProps;
    nextButtonProps?: ButtonProps;
    prevButtonProps?: ButtonProps;
    cancelButtonProps?: ButtonProps;
  };
  formMode?: 'create' | 'edit';
  // Redux implementation
  onValuesChange?: (values: T, previous: T, dispatch: AppDispatch) => void;
}

export type PropsWithForm<T, U = Record<string, unknown> & ElementProps> = {
  mode?: 'create' | 'edit';
  form: UseFormReturnType<T>;
  formState?: unknown;
  setFormState?: React.Dispatch<React.SetStateAction<unknown>>;
  mutation?: UseMutationResult<
    IResponse<Partial<T> & Record<string, unknown>>,
    IResponse<Partial<T> & Record<string, unknown>>
  >;
  [key: string]: unknown;
} & U;

export type ElementProps = {
  mode?: 'create' | 'edit';
  id?: string;
  submitMethod?: 'post' | 'patch';
  getUrl?: string;
  submitUrl?: string;
  onSubmit?: (...args: unknown[]) => void;
  disableGet?: boolean;
  [key: string]: unknown;
};

export type TFormState<T> = {
  [key: string]: T;
};
