import {
  Checkbox,
  CheckboxProps,
  Group,
  MultiSelect,
  MultiSelectProps,
} from '@mantine/core';
import { ExpandableText } from './ExpandableText';

interface MultiSelectWithCheckboxProps extends MultiSelectProps {
  checkboxProps?: CheckboxProps;
  selectedCountLabel?: string;
}

export default function MultiSelectWithCheckbox({
  checkboxProps,
  placeholder,
  selectedCountLabel,
  value,
  ...props
}: MultiSelectWithCheckboxProps) {
  const showCount = selectedCountLabel && value && value.length > 0;
  const countText = showCount
    ? selectedCountLabel.replace('{count}', String(value.length))
    : placeholder;

  const renderMultiSelectOption: MultiSelectProps['renderOption'] = ({
    option,
    checked,
  }) => {
    return (
      <Group>
        <Checkbox readOnly size="xs" checked={checked} {...checkboxProps} />
        <ExpandableText
          textProps={{ size: 'sm' }}
          characterLimit={75}
          width={240}
          text={option.label}
        />
      </Group>
    );
  };

  return (
    <MultiSelect
      renderOption={renderMultiSelectOption}
      placeholder={countText}
      value={value}
      {...props}
      styles={{
        // Only object styles can be merged here (function styles are ignored)
        ...(typeof props.styles === 'object' ? props.styles : {}),
        pill: showCount
          ? { display: 'none' }
          : typeof props.styles === 'object'
            ? props.styles?.pill
            : undefined,
      }}
      classNames={{
        ...props.classNames,
        inputField: [
          props?.classNames && 'inputField' in props.classNames
            ? props?.classNames.inputField
            : '',
        ].join(' '),
      }}
    />
  );
}
