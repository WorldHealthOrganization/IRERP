export default function valueExtractor<T>(
  obj: unknown,
  key: string,
): T | undefined {
  if (typeof obj !== 'object' || obj === null) return undefined;

  const keys = key.split('.');

  let result: unknown = obj;

  for (const k of keys) {
    if (typeof result !== 'object' || result === null) return undefined;

    if (Array.isArray(result)) {
      const index = Number(k);
      if (Number.isNaN(index)) return undefined;
      result = result[index];
    } else {
      result = (result as Record<string, unknown>)[k];
    }
  }

  return result as T;
}

/**
 * @todo shree update the FieldItem interface once it finalize
 */
type FieldItem = {
  id: number;
  group_name: string;
  field_key: string;
  field_label: string;
  field_value: string;
  field_remarks: string;
  field_public: boolean;
  created_at: string;
  updated_at: string | null;
};

export const getFieldByKey = (
  data: FieldItem[],
  fieldKey: string,
): FieldItem | null => {
  return data.find((item) => item.field_key === fieldKey) || null;
};
