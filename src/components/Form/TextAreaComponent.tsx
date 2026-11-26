import { Textarea, TextareaProps } from '@mantine/core';

export type TextAreaComponentProps = Prettify<
  TextareaProps & {
    validateOnChange?: (value: string) => boolean;
  }
>;

export default function TextAreaComponent({
  id,
  error,
  validateOnChange,
  minRows = 4,
  maxRows = 8,
  autosize = true,
  ...rest
}: TextAreaComponentProps) {
  const onChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    let isValid = true;
    if (validateOnChange) {
      isValid = validateOnChange?.(e.target.value) ?? true;
    }
    if (isValid) {
      rest?.onChange?.(e);
    }
  };
  return (
    <Textarea
      key={id}
      minRows={minRows}
      maxRows={maxRows}
      autosize={autosize}
      {...rest}
      onChange={onChange}
      error={error}
    />
  );
}
