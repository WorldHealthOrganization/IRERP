import { TFollowUps } from '@/validations/followup.validation';
import { deepCopy } from '@utils/objectUtils';

export function filterUpdatedFollowUpFields(
  followUp: TFollowUps,
  fieldsToSkipFilter: string[] = [],
) {
  const data: TFollowUps = deepCopy(followUp);
  data.fields = data?.fields?.filter((f) => {
    if (fieldsToSkipFilter.includes(f.field_name as string)) return true;
    const value = f?.updated_value?.[f?.field_name as string];

    if (value === undefined || value === null) return false;
    if (typeof value === 'string') return value.trim() !== '';
    if (Array.isArray(value)) return value.length !== 0;
    if (typeof value === 'object') return Object.keys(value).length !== 0;

    return true;
  });
  return data;
}

export function convertBoolToYesNo(followUp: TFollowUps) {
  const data: TFollowUps = deepCopy(followUp);
  data.fields = data.fields.map((f) => {
    if (f?.value && typeof f.value[f.field_name as string] === 'boolean') {
      f.value[f.field_name as string] = f.value[f.field_name as string]
        ? 'Yes'
        : 'No';
    }
    if (
      f?.updated_value &&
      typeof f.updated_value[f.field_name as string] === 'boolean'
    ) {
      f.updated_value[f.field_name as string] = f.updated_value[
        f.field_name as string
      ]
        ? 'Yes'
        : 'No';
    }
    return f;
  });
  return data;
}
