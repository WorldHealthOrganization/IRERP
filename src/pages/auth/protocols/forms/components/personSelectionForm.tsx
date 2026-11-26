import FormGenerator, { TFieldSet } from '@components/Form';
import {
  ActionIcon,
  Button,
  Fieldset,
  Flex,
  Paper,
  rem,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { IconPlus, IconX } from '@tabler/icons-react';

type Props<T> = {
  form: UseFormReturnType<T>;
  nationalityOptions: string[];
  label: string;
  fieldPrefix?: string;
  isMultiple?: boolean;
  items?: unknown[];
  onAdd?: () => void;
  onRemove?: (index: number) => void;
  maxItems?: number;
};

export default function PersonFormSection<T>({
  form,
  label,
  nationalityOptions,
  fieldPrefix,
  isMultiple = false,
  items,
  onAdd,
  onRemove,
  maxItems = 3,
}: Props<T>) {
  const theme = useMantineTheme();

  const generateFields = (prefix: string): TFieldSet[] => [
    {
      fields: [
        {
          id: `${prefix}.email`,
          type: 'text',
          span: 12,
          label: 'Email',
          placeholder: '...',
        },
        {
          id: `${prefix}.first_name`,
          type: 'text',
          span: 6,
          label: 'First Name',
          placeholder: 'Enter the first name',
        },
        {
          id: `${prefix}.middle_name`,
          type: 'text',
          span: 6,
          label: 'Middle Name',
        },
        {
          id: `${prefix}.last_name`,
          type: 'text',
          span: 12,
          label: 'Last Name',
          placeholder: 'Enter the last name',
        },
        {
          id: `${prefix}.phone`,
          type: 'phone',
          span: 12,
          label: 'Phone',
        },
        {
          id: `${prefix}.title`,
          type: 'text',
          span: 12,
          label: 'Title',
          placeholder: '...',
        },
        {
          id: `${prefix}.nationality`,
          type: 'select',
          span: 12,
          data: nationalityOptions,
          label: 'Nationaity',
          placeholder: 'nationality...',
        },
      ],
    },
  ];

  return (
    <>
      <Text fz="body_m" fw={600}>
        {label}
      </Text>
      <Paper px={rem(16)}>
        <Fieldset>
          {isMultiple && items ? (
            items.map((_, index) => {
              const prefix = `supervisor.${index}`;
              return (
                <Paper
                  key={index}
                  pos="relative"
                  bg="gray.0"
                  radius={theme.radius.xl}
                >
                  {items.length > 1 && (
                    <ActionIcon
                      size="sm"
                      variant="subtle"
                      pos="absolute"
                      top={rem(8)}
                      right={rem(8)}
                      onClick={() => onRemove?.(index)}
                    >
                      <IconX size={16} />
                    </ActionIcon>
                  )}
                  <FormGenerator form={form} fields={generateFields(prefix)} />
                </Paper>
              );
            })
          ) : (
            <FormGenerator form={form} fields={generateFields(fieldPrefix!)} />
          )}
          {isMultiple && (
            <Flex>
              <Button
                variant="default"
                fz="caption_l"
                fw="500"
                leftSection={<IconPlus size={18} />}
                onClick={onAdd}
                disabled={(items?.length ?? 0) >= maxItems}
              >
                Add Supervisor
              </Button>
            </Flex>
          )}
        </Fieldset>
      </Paper>
    </>
  );
}
