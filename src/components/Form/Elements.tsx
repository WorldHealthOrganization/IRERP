import {
  Checkbox,
  CheckboxProps,
  ComboboxItem,
  Group,
  InputWrapper,
  MultiSelect,
  MultiSelectProps,
  NumberInput,
  NumberInputProps,
  PasswordInput,
  PasswordInputProps,
  Radio,
  RadioGroupProps,
  SegmentedControl,
  SegmentedControlProps,
  SelectProps,
  Switch,
  SwitchProps,
  TagsInput,
  TagsInputProps,
  Text,
  TextInput,
  TextInputProps,
  ThemeIcon,
} from '@mantine/core';
import { IconCaretUpDownFilled, IconInfoCircle } from '@tabler/icons-react';
import { ReactNode, RefObject } from 'react';
import Address, { AddressProps } from './Address';

import BrowseFileInput, { BrowseFileInputProps } from './BrowseFileInput';
import CurrencyInput from './Currency';
import CurrencyAmountInput, {
  CurrencyAmountInputProps,
} from './CurrencyAmountInput';
import DateInputComponent, {
  DateInputPropsExtended,
} from './DateInputComponent';
import FileButtonInput, { FileButtonInputProps } from './FileButtonInput';
import FileInput, { FileInputProps } from './FileInput/index';
import FuzzySelect, { FuzzySelectProps } from './FuzzySelect';
import MultiLevelSelect, { MultiLevelSelectProps } from './MultilevelSelect';
import PhoneNumberInput from './PhoneNumber';
import {
  RichTextEditorField,
  RichTextEditorProps,
  RichTextEditorRef,
} from './RichText';
import Select from './Select';
import {
  defaultComboboxProps,
  defaultScrollAreaProps,
} from './selectConstants';
import TextAreaComponent, { TextAreaComponentProps } from './TextAreaComponent';
import YearInput, { YearInputProps } from './YearInput';

export type TFormElementProps = {
  text: Omit<TextInputProps, 'type'>;
  email: Omit<TextInputProps, 'type'>;
  tel: Omit<TextInputProps, 'type'>;
  url: Omit<TextInputProps, 'type'>;
  address: Omit<TextInputProps, 'type'>;
  date: Omit<TextInputProps, 'type'>;
  time: Omit<TextInputProps, 'type'>;
  //
  number: NumberInputProps;
  password: PasswordInputProps;
  select: SelectProps & {
    creatable?: boolean;
    /** Supported by the underlying `Select`, declared here so callers can use it. */
    onSearch?: (search: string) => void;
    onAfterSelect?: (value: string | null, option: ComboboxItem) => void;
  };
  'fuzzy-select': FuzzySelectProps;
  'multi-select': MultiSelectProps;
  'tree-combobox': MultiLevelSelectProps;
  checkbox: CheckboxProps;
  radiogroup: RadioGroupProps;
  addr: AddressProps;
  'date-picker': DateInputPropsExtended;
  'year-picker': YearInputProps & { maxDate?: Date };
  phone: NumberInputProps & { country?: string };
  currency: NumberInputProps;
  file: FileInputProps;
  'file-button': FileButtonInputProps;
  'browse-file': BrowseFileInputProps;
  segmented: SegmentedControlProps & {
    label?: string | ReactNode;
    error?: string;
    required?: boolean;
  };
  switch: SwitchProps;
  textarea: TextAreaComponentProps;
  'rich-text': RichTextEditorProps;
  tag: TagsInputProps;
  'currency-amount': NumberInputProps;
};

type TFormElementBase = {
  id?: string;
  type: keyof TFormElementProps;
  description?: string | ReactNode;
  disabled?: boolean;
  ref?: RefObject<HTMLInputElement>;
  loading?: boolean;
  // Part of what form.getInputProps() returns, so it can be spread on any element
  checked?: boolean;
  defaultChecked?: boolean;
};

/** Props of any form element (loosely typed). */
export type TFormElements = TFormElementBase &
  TFormElementProps[TFormElementBase['type']];

/**
 * Exact props of one form element type. The element's own `type` prop
 * (NumberInput has one) is dropped so it does not clash with ours.
 */
export type TFormElementsOf<K extends keyof TFormElementProps> = Omit<
  TFormElementBase,
  'type'
> & { type: K } & Omit<TFormElementProps[K], 'type'>;

// Without a type argument the props are checked loosely; with one
// (e.g. `<FormElements<'select'> ...>`) they are checked exactly.
export default function FormElements(props: TFormElements): ReactNode;
export default function FormElements<K extends keyof TFormElementProps>(
  props: TFormElementsOf<K>,
): ReactNode;
export default function FormElements({
  type,
  id,
  ref,
  loading,
  ...rest
}: TFormElements) {
  const error = rest.error && (
    <Group wrap="nowrap" gap="xs">
      <ThemeIcon size={16} variant="transparent" color="red.6">
        <IconInfoCircle />
      </ThemeIcon>
      <Text size="caption_m">{rest.error}</Text>
    </Group>
  );
  switch (type) {
    case 'year-picker':
      return (
        <YearInput
          {...(rest as TFormElementProps['year-picker'])}
          error={error}
          key={id}
        />
      );
    case 'text':
    case 'email':
    case 'tel':
    case 'url':
    case 'address':
    case 'date':
    case 'time':
      return (
        <TextInput
          type={type}
          ref={ref}
          {...(rest as TextInputProps)}
          error={error}
          key={id}
        />
      );
    case 'currency-amount':
      return (
        <CurrencyAmountInput
          {...(rest as CurrencyAmountInputProps)}
          error={error}
          key={id}
        />
      );
    case 'phone':
      return (
        <PhoneNumberInput
          {...(rest as NumberInputProps & { country?: string })}
          error={error}
          key={id}
        />
      );
    case 'date-picker':
      return (
        <DateInputComponent
          {...(rest as DateInputPropsExtended)}
          error={error}
          key={id}
        />
      );
    case 'number':
      return (
        <NumberInput
          {...(rest as NumberInputProps)}
          allowNegative={false}
          hideControls={true}
          key={id}
          error={error}
        />
      );
    case 'password':
      return (
        <PasswordInput
          {...(rest as PasswordInputProps)}
          error={error}
          key={id}
        />
      );
    case 'select':
      return loading ? (
        // @ts-expect-error fix later
        <Select {...rest} disabled />
      ) : (
        <Select
          {...(rest as SelectProps)}
          id={id}
          scrollAreaProps={{
            ...defaultScrollAreaProps,
            ...(rest as SelectProps)?.scrollAreaProps,
          }}
          comboboxProps={{
            ...defaultComboboxProps,
            ...(rest as SelectProps)?.comboboxProps,
          }}
          value={rest.value as string | null}
          error={error}
          rightSection={<IconCaretUpDownFilled size={16} color="#0D112666" />}
        />
      );
    case 'fuzzy-select':
      // No `rightSection` override: Mantine only renders the clear button when
      // the right section is free, and clearing a mistyped institution name is
      // the common case here.
      return (
        <FuzzySelect {...(rest as FuzzySelectProps)} id={id} error={error} />
      );
    case 'multi-select':
      return (
        <MultiSelect
          {...(rest as MultiSelectProps)}
          value={Array.isArray(rest?.value) ? rest.value.map(String) : []}
          error={error}
          key={id}
          maxDropdownHeight={200}
          withScrollArea
          scrollAreaProps={{
            type: 'always',
            scrollbarSize: 8,
            styles: {
              thumb: { backgroundColor: '#999', borderRadius: 4 },
            },
          }}
        />
      );
    case 'tree-combobox':
      return <MultiLevelSelect key={id} {...(rest as MultiLevelSelectProps)} />;
    case 'addr':
      return (
        <Address
          {...(rest as unknown as AddressProps)}
          error={error}
          key={id}
        />
      );

    case 'currency':
      return (
        <CurrencyInput {...(rest as NumberInputProps)} error={error} key={id} />
      );
    case 'radiogroup':
      return (
        <Radio.Group
          style={{ flexDirection: 'row' }}
          {...(rest as unknown as RadioGroupProps)}
          error={error}
          key={id}
        />
      );
    case 'segmented':
      return (
        <InputWrapper
          labelProps={{ w: '100%' }}
          label={rest?.label}
          description={rest?.description}
          error={error}
          // @ts-expect-error required is valid props
          required={rest?.required}
        >
          <SegmentedControl
            {...(rest as unknown as SegmentedControlProps)}
            key={id}
          />
        </InputWrapper>
      );
    case 'checkbox':
      return <Checkbox {...(rest as CheckboxProps)} error={error} key={id} />;
    case 'switch':
      return <Switch {...(rest as SwitchProps)} error={error} key={id} />;
    case 'textarea':
      return (
        <TextAreaComponent
          key={id}
          id={id}
          {...(rest as TextAreaComponentProps)}
          error={error}
        />
      );
    case 'file':
      return (
        <FileInput
          {...(rest as unknown as FileInputProps)}
          error={error}
          key={id}
        />
      );
    case 'browse-file':
      return (
        <BrowseFileInput
          {...(rest as unknown as FileInputProps)}
          error={error}
          key={id}
        />
      );
    case 'file-button':
      return (
        <>
          <FileButtonInput
            {...(rest as FileButtonInputProps)}
            key={id}
            error={error}
          />
        </>
      );
    case 'rich-text':
      return (
        <RichTextEditorField
          {...(rest as RichTextEditorProps)}
          error={error}
          ref={ref as React.ForwardedRef<RichTextEditorRef>}
          key={id}
        />
      );
    case 'tag':
      return <TagsInput {...(rest as TagsInputProps)} error={error} key={id} />;
    default:
      return <TextInput {...(rest as TextInputProps)} error={error} key={id} />;
  }
}
