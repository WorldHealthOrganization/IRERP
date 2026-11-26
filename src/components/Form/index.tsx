import { FieldsMap } from '@/interface/fields.interface';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import {
  Fieldset,
  FieldsetProps,
  Grid,
  GridColProps,
  Stack,
} from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import spreadOnCondition from '@utils/spreadOnCondition';
import React, { ReactElement, ReactNode } from 'react';
import { ZodSchema } from 'zod';
import FormElements, { TFormElementProps, TFormElements } from './Elements';
import HelperText from './helperText';
import ReduxFormField from './ReduxFormField';

export type FieldOptions = TFormElements & {
  reference?: string;
  span?: GridColProps['span'];
  id: string;
  helperText?: string | ReactNode;
  containerClassName?: string;
};

export type TFieldSet = {
  fields: (
    | (FieldOptions & {
        manualControl?: boolean;
        validationSchema?: ZodSchema<unknown>;
      })
    | ReactElement
  )[];
} & FieldsetProps;

export interface FormGeneratorProps<T> {
  fields: TFieldSet[];
  form?: UseFormReturnType<T>;
  reduxState?: FieldsMap;
}

export default function FormGenerator<T = Record<string, unknown>>({
  fields,
  form,
  reduxState,
}: FormGeneratorProps<T>) {
  const { t } = useTranslation();
  return (
    <Stack>
      {fields.map((fieldSet, index) => {
        return (
          <Fieldset
            legend={t(fieldSet.legend as string)}
            key={fieldSet?.id || index}
            {...fieldSet}
          >
            <Grid>
              {fieldSet.fields.map((field, index) => {
                if (React.isValidElement(field)) {
                  return <Grid.Col key={field.key}>{field}</Grid.Col>;
                } else {
                  const {
                    manualControl = false,
                    span = 3,
                    ...fieldOptions
                  } = field as FieldOptions & { manualControl?: boolean };
                  const { onChange, ...rest } = (
                    form as UseFormReturnType<T>
                  ).getInputProps(fieldOptions.id, {
                    type:
                      fieldOptions.type === 'checkbox' ? 'checkbox' : 'input',
                  });

                  type OnChangeArgs = Parameters<
                    // @ts-expect-error - fix later
                    TFormElementProps[FieldOptions['type']]['onChange']
                  >;

                  const elementOnChange: TFormElementProps[FieldOptions['type']]['onChange'] =
                    (...args: OnChangeArgs) => {
                      if (typeof fieldOptions?.onChange === 'function') {
                        (
                          fieldOptions.onChange as (
                            ...args: OnChangeArgs
                          ) => void
                        )(...args);
                      }
                      if (!manualControl) {
                        onChange?.(...args);
                      }
                    };

                  return (
                    <Grid.Col key={fieldOptions?.id || index} span={span}>
                      {reduxState && fieldOptions.reference ? (
                        <ReduxFormField
                          containerClassName={fieldOptions?.containerClassName}
                          reference={fieldOptions.reference}
                          reduxState={reduxState}
                          {...({
                            ...fieldOptions,
                          } as Partial<TFormElements>)}
                          {...(spreadOnCondition(!manualControl, {
                            ...rest,
                          }) as Partial<TFormElements>)}
                          // @ts-expect-error fix later
                          onChange={elementOnChange}
                          value={fieldOptions?.value ?? rest?.value}
                          label={
                            typeof fieldOptions?.label === 'string' ? (
                              <Translation tkey={fieldOptions?.label} />
                            ) : (
                              fieldOptions?.label
                            )
                          }
                          {...('placeholder' in fieldOptions && {
                            placeholder: t(fieldOptions?.placeholder as string),
                          })}
                          type={fieldOptions.type || 'text'}
                        />
                      ) : (
                        <FormElements
                          {...({
                            ...fieldOptions,
                          } as Partial<TFormElements>)}
                          {...(spreadOnCondition(!manualControl, {
                            ...rest,
                          }) as Partial<TFormElements>)}
                          onChange={elementOnChange}
                          value={fieldOptions?.value ?? rest?.value}
                          label={
                            typeof fieldOptions?.label === 'string' ? (
                              <Translation tkey={fieldOptions?.label} />
                            ) : (
                              fieldOptions?.label
                            )
                          }
                          {...('placeholder' in fieldOptions && {
                            placeholder: t(fieldOptions?.placeholder as string),
                          })}
                          type={fieldOptions.type || 'text'}
                        />
                      )}
                      {fieldOptions.helperText && !reduxState && (
                        <HelperText helperText={fieldOptions.helperText} />
                      )}
                    </Grid.Col>
                  );
                }
              })}
            </Grid>
          </Fieldset>
        );
      })}
    </Stack>
  );
}
