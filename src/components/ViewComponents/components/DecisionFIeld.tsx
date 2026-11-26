import { CommentFormType } from '@/interface/comment.interface';
import FormElements from '@components/Form/Elements';
import { Button } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { useRef } from 'react';

interface DecisionFieldProps {
  open: () => void;
  close: () => void;
  form: UseFormReturnType<CommentFormType>;
}

export default function DecisionField({
  open,
  close,
  form,
}: DecisionFieldProps) {
  const submitRef = useRef<HTMLButtonElement>(null);
  function handleChangeDecision(value: string) {
    switch (value) {
      case 'appropriate':
        form.setFieldValue('decision', 'appropriate');
        submitRef.current?.click();
        close();
        break;
      case 'not_appropriate':
      case 'not_applicable':
        open();
        break;
    }
  }
  return (
    <>
      {/* @ts-expect-error - fix later */}
      <FormElements
        id="reviewStatus"
        type="segmented"
        size="xs"
        classNames={{
          root: '!rounded-[var(--mantine-radius-xl)]',
          control: '!p-0.5',
        }}
        data={[
          { label: 'Appropriate', value: 'appropriate' },
          { label: 'Not Appropriate', value: 'not_appropriate' },
          { label: 'Not Applicable', value: 'not_applicable' },
        ]}
        value={form.getValues().decision}
        onChange={handleChangeDecision}
      />
      <Button ref={submitRef} type="submit" hidden />
    </>
  );
}
