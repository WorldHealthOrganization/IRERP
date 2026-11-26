import { IResponse } from '@/interface/api.interface';
import Translation from '@components/Translation';
import { Button, Container, Flex, Stack } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { UseMutationResult } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { FormValues } from './devTools/FormValues';
import {
  CommonOptions,
  ElementProps,
  IWithFormOptions,
  PropsWithForm,
} from './withForm.types';

export default function FormComponent<T extends Partial<T>, U = ElementProps>({
  formMode = 'create',
  form,
  formMutate,
  component,
  formHeader,
  containerProps,
  actionButtonsProps,
  transformData,
  customSubmitHandler,
  submitButton,
  formFooter,
  formState,
  setFormState,
  mode = 'uncontrolled',
  setSubmitter,
  ...extraFields
}: IWithFormOptions<T> & {
  form: UseFormReturnType<T>;
  component: { Component: React.FC<PropsWithForm<T, U>> };

  formMutate: UseMutationResult<
    IResponse<Partial<T> & Record<string, unknown>>,
    IResponse<Partial<T> & Record<string, unknown>>
  >;
  formState: unknown;
  setFormState: React.Dispatch<React.SetStateAction<unknown>>;
  setSubmitter: React.Dispatch<React.SetStateAction<HTMLElement | null>>;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const params = useParams();
  const dispatch = useDispatch();

  const commonOptions: CommonOptions = {
    navigate,
    searchParams,
    params,
    dispatch,
    location,
  };
  async function handleSubmit(
    values: T,
    event: React.FormEvent<HTMLFormElement | HTMLButtonElement>,
  ) {
    if (
      event.nativeEvent instanceof SubmitEvent &&
      event.nativeEvent.submitter
    ) {
      setSubmitter(event.nativeEvent.submitter);
    }
    let data: Promise<T> | T | unknown = { ...values };
    const options = { ...commonOptions, event };
    if (transformData) {
      data = await transformData(values, options);
    }
    if (customSubmitHandler) {
      customSubmitHandler?.(
        data as Partial<T> & Record<string, unknown>,
        options,
      );
    } else {
      formMutate.mutate(data as Partial<T>);
      if (formMutate.isSuccess) {
        form.reset();
      }
    }
  }
  return (
    <Container
      w="100%"
      component="form"
      // @ts-expect-error not an issue
      onSubmit={form.onSubmit(handleSubmit)}
      {...containerProps}
    >
      {formHeader}
      <Stack>
        <component.Component
          mode={formMode}
          form={form}
          formState={formState}
          setFormState={setFormState}
          mutation={formMutate}
          {...(extraFields as U)}
        />

        <Flex justify="center" gap="md" {...actionButtonsProps?.containerProps}>
          {!submitButton?.custom && (
            <Button
              w={{ md: 150 }}
              id="defaultFormSubmitButton"
              type="submit"
              loading={formMutate.isPending}
              // @ts-expect-error ts(2769)
              onClick={form.onSubmit(handleSubmit)}
              {...actionButtonsProps?.submitButtonProps}
            >
              <Translation tkey={submitButton?.tKey || 'Submit'} />
            </Button>
          )}
        </Flex>
      </Stack>
      {formFooter}
      {import.meta.env.DEV && (
        <FormValues form={form} mode={mode} formState={formState} />
      )}
    </Container>
  );
}
