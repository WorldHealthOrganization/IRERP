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
import { TFormElementProps, TFormElements } from './Elements';
import HelperText from './helperText';
import ReduxFormField from './ReduxFormField';

export type FieldOptions = TFormElements & {
  span?: GridColProps['span'];
  id: string;
  helperText?: string | ReactNode;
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

export interface ReduxFieldGeneratorProps<T> {
  fields: TFieldSet[];
  form?: UseFormReturnType<T>;
  reduxState: FieldsMap;
}

export default function ReduxFieldGenerator<T = Record<string, unknown>>({
  fields,
  form,
}: ReduxFieldGeneratorProps<T>) {
  const { t } = useTranslation();
  return (
    <Stack>
      {fields.map((fieldSet, index) => {
        return (
          <Fieldset
            legend={t(fieldSet.legend as string)}
            key={index}
            {...fieldSet}
          >
            <Grid>
              {fieldSet.fields.map((field, index) => {
                if (React.isValidElement(field)) {
                  return field;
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
                    <Grid.Col key={index} span={span}>
                      <ReduxFormField
                        reference=""
                        reduxState={{}}
                        {...({
                          ...fieldOptions,
                        } as Partial<TFormElements>)}
                        {...(spreadOnCondition(!manualControl, {
                          ...rest,
                        }) as Partial<TFormElements>)}
                        // @ts-expect-error - fix later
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
                      {fieldOptions.helperText && (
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
