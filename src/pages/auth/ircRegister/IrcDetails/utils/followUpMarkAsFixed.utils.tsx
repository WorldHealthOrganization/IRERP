import { updateFollowUpError } from '@/redux/slices/followup.slice';
import { Dispatch } from '@reduxjs/toolkit';
import normalizeCamelCase from '@utils/normalizeCamelCase';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { isSnakeCase } from '@utils/stringUtils';
import { ZodError } from 'zod';

export const updateFollowUpFieldError = ({
  fieldName,
  dispatch,
  SectionFollowUpId,
  errorPayload,
}: {
  fieldName: string;
  SectionFollowUpId: ID;
  dispatch: Dispatch;
  errorPayload: ZodError | null;
}) => {
  dispatch(
    updateFollowUpError({
      id: SectionFollowUpId,
      errors: {
        [fieldName]:
          errorPayload === null ? errorPayload : JSON.stringify(errorPayload),
      },
    }),
  );
};

export const getFollowUpZodError = (fieldName: string) => {
  return new ZodError([
    {
      code: 'custom',
      path: [fieldName],
      message: `${isSnakeCase(fieldName) ? normalizeSnakeCase(fieldName) : normalizeCamelCase(fieldName)} is Required`,
    },
  ]);
};
