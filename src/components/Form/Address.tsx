import { IListReponse } from '@/interface/api.interface';
import { City, Country, State } from '@/validations/address.validation';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import {
  Combobox,
  Input,
  InputBase,
  InputWrapper,
  InputWrapperProps,
  ScrollArea,
  TextInput,
  Tooltip,
  useCombobox,
} from '@mantine/core';
import { IconAlertCircle, IconCaretUpDownFilled } from '@tabler/icons-react';
import spreadOnCondition from '@utils/spreadOnCondition';
import { ReactNode, useEffect, useState } from 'react';

export interface AddressValue extends Country, State, City {
  name: string;
  id: string;
  [key: string]: unknown;
}

export interface AddressProps extends Omit<
  InputWrapperProps,
  'onChange' | 'defaultValue'
> {
  id: string;
  addrType: 'country' | 'state' | 'city';
  countryId?: ID;
  stateId?: ID;
  onChange?: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  value?: string;
  valueKey?: 'name' | 'id';
  error?: string | ReactNode;
}

export default function Address({
  id,
  addrType,
  onChange,
  label,
  description,
  countryId,
  stateId,
  value,
  disabled,
  error,
  valueKey = 'name',
  ...props
}: AddressProps) {
  const { t } = useTranslation();
  const transformedLabel = typeof label === 'string' ? t(label) : label;
  switch (addrType) {
    case 'country':
      return (
        <AddressSelect
          id={id}
          label={transformedLabel}
          description={description}
          {...spreadOnCondition(!!onChange, { onChange })}
          url="/countries/?limit=all"
          placeholder="Select country"
          value={value}
          disabled={disabled}
          error={error}
          valueKey={valueKey}
          {...props}
        />
      );
    case 'state':
      if (!countryId)
        return (
          <InputWrapper
            withAsterisk={props?.withAsterisk}
            label={transformedLabel}
            description={description}
            error={error}
          >
            <InputBase
              rightSection={
                <Tooltip label="Please select country first">
                  <IconAlertCircle />
                </Tooltip>
              }
              disabled
              placeholder="Please select country first"
            />
          </InputWrapper>
        );
      return (
        <AddressSelect
          id={id}
          label={transformedLabel}
          description={description}
          {...spreadOnCondition(!!onChange, { onChange })}
          url={`/states/?country=${countryId}&limit=all`}
          placeholder="Select state"
          value={value}
          disabled={disabled}
          error={error}
          valueKey={valueKey}
          {...props}
        />
      );
    case 'city':
      if (!stateId || !countryId)
        return (
          <InputWrapper
            label={transformedLabel}
            description={description}
            error={error}
            withAsterisk={props?.withAsterisk}
          >
            <InputBase
              rightSection={
                <Tooltip label="Please select state first">
                  <IconAlertCircle />
                </Tooltip>
              }
              disabled
              placeholder="Please select state first"
            />
          </InputWrapper>
        );
      return (
        <AddressSelect
          id={id}
          label={transformedLabel}
          description={description}
          {...spreadOnCondition(!!onChange, { onChange })}
          url={`/cities/?country=${countryId}&state=${stateId}&limit=all`}
          placeholder="Select city"
          value={value}
          disabled={disabled}
          error={error}
          valueKey={valueKey}
          {...props}
        />
      );
    default:
      return <TextInput label={transformedLabel} description={description} />;
  }
}

interface AddressSelectProps {
  id: string;
  label: ReactNode | string;
  description: ReactNode | string;
  onChange?: (value: string) => void;
  url: string;
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  error?: string | ReactNode;
  withAsterisk?: boolean;
  valueKey: 'name' | 'id';
}

function AddressSelect({
  id,
  url,
  label,
  description,
  onChange,
  placeholder = 'Select',
  value,
  defaultValue,
  disabled = false,
  error,
  withAsterisk = false,
  valueKey = 'name',
}: AddressSelectProps) {
  const { t } = useTranslation();
  const [search, setSearch] = useState<string>('');
  const combobox = useCombobox({
    onDropdownClose: () => {
      // if (typeof value === 'string') {
      //   setSearch(value);
      // }
      combobox.resetSelectedOption();
    },
  });

  const data = useFetch<'get', IListReponse<AddressValue>>(url, 'get', {
    enabled: !!url,
    staleTime: Infinity,
  });

  const options = (
    (data?.data as IListReponse<AddressValue>)?.data?.results || []
  )
    ?.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()))
    ?.sort((a, b) => {
      const aMatches = a.name
        .toLowerCase()
        .includes((search || '').toLowerCase())
        ? 0
        : 1;
      const bMatches = b.name
        .toLowerCase()
        .includes((search || '').toLowerCase())
        ? 0
        : 1;
      return aMatches - bMatches;
    })
    .map(
      (item) =>
        item && (
          <Combobox.Option
            value={String(item?.[valueKey])}
            active={String(item?.[valueKey]) === String(value)}
            key={item.id}
          >
            {item.name}
          </Combobox.Option>
        ),
    );

  useEffect(() => {
    const dValue = (
      data?.data as IListReponse<AddressValue>
    )?.data?.results?.find(
      (opt) =>
        String(opt?.[valueKey]) === String(value) ||
        String(opt?.[valueKey]) === String(defaultValue),
    );
    if (typeof dValue?.name === 'string') {
      setSearch(dValue.name);
    }
  }, [value, defaultValue, data?.data?.data?.results]);

  return (
    <Input.Wrapper
      id={id}
      label={typeof label === 'string' ? t(label) : label}
      description={description}
      withAsterisk={withAsterisk}
    >
      <Combobox
        key={id}
        store={combobox}
        onOptionSubmit={(val, option) => {
          setSearch(option?.children as string);
          if (onChange) {
            onChange(val);
          }
          combobox.closeDropdown();
        }}
      >
        <Combobox.Target>
          <TextInput
            value={search}
            onChange={(event) => {
              setSearch(event.currentTarget.value);
              if (!combobox.dropdownOpened) {
                combobox.openDropdown();
              }
              combobox.updateSelectedOptionIndex();
              // No onChange here: typing a search must not update the form/redux value
            }}
            rightSection={<IconCaretUpDownFilled size={16} color="#0D112666" />}
            disabled={disabled}
            placeholder={placeholder}
            error={error}
            onClick={() => combobox.openDropdown()}
            onFocus={() => combobox.openDropdown()}
            onBlur={() => combobox.closeDropdown()}
          />
        </Combobox.Target>

        <Combobox.Dropdown hidden={options?.length < 1}>
          <ScrollArea.Autosize type="always" mah={200} scrollbars="y">
            <Combobox.Options>{options}</Combobox.Options>
          </ScrollArea.Autosize>
        </Combobox.Dropdown>
      </Combobox>
    </Input.Wrapper>
  );
}
