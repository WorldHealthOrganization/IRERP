import type {
  AcceptableType,
  Field,
  FieldsMap,
} from '@/interface/fields.interface';

export function getReduxFormField<T extends AcceptableType>(
  reference: string,
  state: FieldsMap,
): Field<T> {
  // @ts-expect-error: TypeScript doesn't recognize the structure
  const field: Field<T> = reference
    .split('.')
    .join('.value.')
    .split('.')
    // @ts-expect-error: TypeScript doesn't recognize the structure
    .reduce((acc, part) => {
      if (acc && typeof acc === 'object' && part in acc) {
        return acc[part];
      }
      return undefined;
    }, state);

  return field;
}

export function setReduxFormField(
  reference: string,
  value: AcceptableType,
  state: FieldsMap,
) {
  const parts: string[] = reference.split('.');
  const lastPart: string = parts.pop() as string;
  // @ts-expect-error: TypeScript doesn't recognize the structure
  const target = parts.reduce((acc: FieldsMap, part: string) => {
    if (!acc[part]) {
      acc[part] = {};
    }
    return acc[part];
  }, state);

  if (lastPart) {
    // @ts-expect-error: TypeScript doesn't recognize the structure
    target[lastPart] = { ...target[lastPart], value };
  }
  return state;
}

function isField(obj: unknown): obj is Field {
  // @ts-expect-error: TypeScript doesn't recognize the structure
  return obj && typeof obj === 'object' && 'value' in obj;
}

function isFieldsMap(obj: unknown): obj is FieldsMap {
  // @ts-expect-error: TypeScript doesn't recognize the structure
  return obj && typeof obj === 'object' && !('value' in obj);
}

function isPrimitive(val: unknown): val is string | number | boolean {
  return ['string', 'number', 'boolean'].includes(typeof val);
}

function isObject(val: unknown): val is Record<string, unknown> {
  if (
    ['id', 'title', 'file'].every((key) =>
      Object.keys((val as object) || {}).includes(key),
    )
  )
    return false;
  return val !== null && typeof val === 'object' && !Array.isArray(val);
}

export function updateReduxFormField<T extends Record<string, unknown>>(
  values: T,
  fields: FieldsMap,
  updateKey: keyof Field = 'value',
): FieldsMap {
  const updatedFields: FieldsMap = { ...fields };

  for (const key in fields) {
    const formValue = values && key in values ? values[key] : undefined;
    const fieldOrNested = fields[key];

    if (!fieldOrNested) continue;

    // Handle nested FieldsMap
    if (isFieldsMap(fieldOrNested) && typeof formValue === 'object') {
      updatedFields[key] = updateReduxFormField(
        // @ts-expect-error: TypeScript doesn't recognize the structure
        formValue,
        fieldOrNested as FieldsMap,
        updateKey,
      );
    }

    // Handle Field<T[]>, possibly with nested Field<T> inside
    else if (isField(fieldOrNested)) {
      if (Array.isArray(formValue) && formValue.length > 0) {
        // Case: Field<Primitive[]>
        if (isPrimitive(formValue[0])) {
          updatedFields[key] = {
            ...fieldOrNested,
            [updateKey]: formValue,
          };
        }

        // Case: Field<Object[]> — recursively update each entry
        else if (isObject(formValue[0])) {
          const updatedArray = formValue.map((item: unknown, i: number) => {
            const existingItem =
              // @ts-expect-error: TypeScript doesn't recognize the structure
              (fieldOrNested[updateKey] as unknown)?.[i] ?? {};
            const updatedItem: Record<string, Field> = {};

            // @ts-expect-error: TypeScript doesn't recognize the structure
            for (const subKey in item) {
              const existingSubField = existingItem[subKey] ?? {};
              updatedItem[subKey] = {
                ...existingSubField,
                // @ts-expect-error: TypeScript doesn't recognize the structure
                [updateKey]: item[subKey],
              };
            }

            return updatedItem;
          });

          updatedFields[key] = {
            ...fieldOrNested,
            [updateKey]: updatedArray,
          };

          // Cross-populate: ensure items in both 'value' and 'oldValue' arrays
          // contain both context if available.
          const otherKey = updateKey === 'value' ? 'oldValue' : 'value';
          const otherArray = fieldOrNested[otherKey];

          if (Array.isArray(otherArray)) {
            const maxLength = Math.max(updatedArray.length, otherArray.length);
            const mergedArray = [];

            for (let i = 0; i < maxLength; i++) {
              const currentItem = updatedArray[i] || {};
              const otherItem = (otherArray[i] as Record<string, Field>) || {};
              const mergedItem = { ...currentItem };

              const allKeys = new Set([
                ...Object.keys(currentItem),
                ...Object.keys(otherItem),
              ]);

              allKeys.forEach((k) => {
                mergedItem[k] = {
                  ...(currentItem[k] || {}),
                  ...(otherItem[k] || {}),
                };
              });
              mergedArray[i] = mergedItem;
            }
            // Update the primary 'value' array to have merged fields
            updatedFields[key].value = mergedArray;
            // Also maintain the separate 'oldValue' array for compatibility
            if (otherKey === 'oldValue' || updateKey === 'oldValue') {
              updatedFields[key].oldValue = mergedArray;
            }
          }
        } else {
          updatedFields[key] = {
            ...fieldOrNested,
            [updateKey]: formValue,
          };
        }
      }

      // Case: Field<Primitive | Object>
      else if (
        isPrimitive(formValue) ||
        formValue === null ||
        formValue === undefined
      ) {
        updatedFields[key] = {
          ...fieldOrNested,
          [updateKey]: formValue,
        };
      }

      // Case: Field<Object> with nested fields inside
      else if (isObject(formValue)) {
        const updatedObject: Record<string, Field> = {};

        for (const subKey in formValue) {
          const existingSubField =
            // @ts-expect-error: TypeScript doesn't recognize the structure
            (fieldOrNested[updateKey] as unknown)?.[subKey] ?? {};
          updatedObject[subKey] = {
            ...existingSubField,
            [updateKey]: formValue[subKey],
          };
        }

        updatedFields[key] = {
          ...fieldOrNested,
          [updateKey]: updatedObject,
        };

        // Cross-populate for single objects
        const otherKey = updateKey === 'value' ? 'oldValue' : 'value';
        const otherObject = fieldOrNested[otherKey] as Record<string, Field>;

        if (isObject(otherObject)) {
          const mergedObject: Record<string, Field> = { ...updatedObject };
          const allKeys = new Set([
            ...Object.keys(updatedObject),
            ...Object.keys(otherObject),
          ]);

          allKeys.forEach((k) => {
            mergedObject[k] = {
              ...(updatedObject[k] || {}),
              ...(otherObject[k] || {}),
            };
          });
          updatedFields[key].value = mergedObject;
          updatedFields[key].oldValue = mergedObject;
        }
      }
    }
  }

  return updatedFields;
}

export function extractFormValues<T extends FieldsMap>(
  fields: T,
  valueKey: keyof Field = 'value',
): unknown {
  const result: unknown = {};

  for (const key in fields) {
    const entry = fields[key];

    if (isField(entry)) {
      const value = entry[valueKey];

      // Handle Field<T[]>
      if (Array.isArray(value)) {
        if (value.length > 0 && isField(value[0]?.[Object.keys(value[0])[0]])) {
          // Case: Field<Object[]> — deeply extract each object
          // @ts-expect-error: TypeScript doesn't recognize the structure
          result[key] = value.map((item) => {
            const obj: unknown = {};
            for (const subKey in item) {
              // @ts-expect-error: TypeScript doesn't recognize the structure
              obj[subKey] = item[subKey][valueKey];
            }
            return obj;
          });
        } else {
          // Case: Field<Primitive[]>
          // @ts-expect-error: TypeScript doesn't recognize the structure
          result[key] = value;
        }
      }

      // Handle Field<Primitive | Object>
      else if (isPrimitive(value) || value == null) {
        // @ts-expect-error: TypeScript doesn't recognize the structure
        result[key] = value;
      }

      // Case: Field<Object> with nested fields inside
      else if (isObject(value) && isField(value[Object.keys(value)[0]])) {
        const obj: unknown = {};
        for (const subKey in value) {
          // @ts-expect-error: TypeScript doesn't recognize the structure
          obj[subKey] = value[subKey][valueKey];
        }
        // @ts-expect-error: TypeScript doesn't recognize the structure
        result[key] = obj;
      }

      // Fallback
      else {
        // @ts-expect-error: TypeScript doesn't recognize the structure
        result[key] = value;
      }
    }

    // Handle nested FieldsMap
    else if (isFieldsMap(entry)) {
      // @ts-expect-error: TypeScript doesn't recognize the structure
      result[key] = extractFormValues(entry as FieldsMap, valueKey);
    }
  }

  return result;
}
