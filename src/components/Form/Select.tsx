import {
  ComboboxData,
  ComboboxItem,
  Select as MantineSelect,
  SelectProps,
} from '@mantine/core';
import { omit } from '@utils/objectUtils';
import spreadOnCondition from '@utils/spreadOnCondition';
import { useEffect, useState } from 'react';
import {
  defaultComboboxProps,
  defaultScrollAreaProps,
  isNewValue,
  NEW_VALUE_PREFIX,
  renderNewOption,
  renderPlainOption,
  startsWithNewValue,
  stripNewValuePrefix,
} from './selectConstants';

export default function Select(
  props: SelectProps & {
    creatable?: boolean;
    onSearch?: (search: string) => void;
    onAfterSelect?: (value: string | null, option: ComboboxItem) => void;
  },
) {
  const [value, setValue] = useState<string | null>(props.value || null);
  const [search, setSearch] = useState<string>('');
  const [options, setOptions] = useState<ComboboxData>(props.data || []);
  const [newOption, setNewOption] = useState<string | ComboboxItem | null>(
    null,
  );

  const handleValueChange = (newValue: string | null, option: ComboboxItem) => {
    if (newValue && startsWithNewValue(newValue)) {
      const newItem = stripNewValuePrefix(newValue);
      setNewOption({ value: newItem, label: newItem });
      setValue(newItem);
      props.onChange?.(newItem, option);
    } else {
      setValue(newValue);
      props.onChange?.(newValue, option);
    }
    props.onAfterSelect?.(newValue, option);
  };

  const handleSearchChange = (search: string) => {
    setSearch(search);
    props?.onSearch?.(search);
    setOptions(() => {
      if (props.creatable && search) {
        const opts =
          props.data?.filter((item) => {
            if (typeof item === 'string') {
              return item.toLowerCase().includes(search.toLowerCase());
            } else if ('label' in (item as ComboboxItem)) {
              return (item as ComboboxItem).label
                .toLowerCase()
                .includes(search.toLowerCase());
            } else {
              return false;
            }
          }) || [];

        const searchTermAlreadyExists = opts.some((item) =>
          typeof item === 'string'
            ? item.toLowerCase() === search.toLowerCase()
            : (item as ComboboxItem).label.toLowerCase() ===
              search.toLowerCase(),
        );
        if (!searchTermAlreadyExists) {
          opts.push({
            label: `Add: ${search}`,
            value: `${NEW_VALUE_PREFIX}${search}`,
          });
        }
        return opts;
      } else return props.data || [];
    });
  };

  useEffect(() => {
    setOptions(props.data || []);
  }, [props.data]);

  useEffect(() => {
    if (props?.value) {
      setValue(props.value);
    }
    if (!props?.value) {
      setSearch('');
    }
  }, [props.value]);

  return (
    <MantineSelect
      {...(spreadOnCondition(!!props?.creatable, {
        searchable: true,
        clearable: true,
      }) as Partial<SelectProps>)}
      {...omit(props as Record<string, unknown>, [
        'onChange',
        'data',
        'value',
        'creatable',
      ])}
      scrollAreaProps={{
        ...defaultScrollAreaProps,
        ...props?.scrollAreaProps,
      }}
      comboboxProps={{
        width: 'target',
        ...defaultComboboxProps,
        ...props?.comboboxProps,
      }}
      renderOption={({ option }) =>
        isNewValue(option.value)
          ? renderNewOption({ option })
          : renderPlainOption({ option })
      }
      onSearchChange={handleSearchChange}
      searchValue={search}
      value={String(value)}
      onChange={handleValueChange}
      data={options
        .filter((o) => {
          if (typeof o === 'object') {
            // Option groups have no value of their own
            return 'value' in o && !!o.value;
          } else if (typeof o === 'string') {
            return true;
          }
          return false;
        })
        .concat(newOption ? [newOption] : [])}
    />
  );
}
