import { TField } from '@/validations/followup.validation';
import { TFile } from '@/validations/misc.validation';
import downloadAuthFile from '@libs/downloadAuthFile';
import { Badge, Group, rem, Text, useMantineTheme } from '@mantine/core';
import { IconFileInvoice } from '@tabler/icons-react';

export default function FileOldNewValue({ data: f }: { data: TField }) {
  const theme = useMantineTheme();
  const oldValue = f.value?.[f.field_name as string] as unknown as TFile[];
  const newValue = f.updated_value?.[
    f.field_name as string
  ] as unknown as TFile[];

  return (
    <>
      <Group gap={rem(8)}>
        <Text size="caption_m" fw={400}>
          File
          {' - '}
        </Text>
        {Array.isArray(newValue) &&
          newValue.length > 0 &&
          newValue.map((file, index) => {
            return (
              <Badge
                key={index}
                onClick={() => {
                  downloadAuthFile(file?.file as string);
                }}
                radius={8}
                bg={theme.colors.blue[1]}
                leftSection={
                  <IconFileInvoice size={16} color={theme.colors.blue[10]} />
                }
                style={{
                  cursor: 'pointer',
                  borderColor: theme.colors.blue[7],
                  borderWidth: '1px',
                  maxWidth: rem(200),
                }}
                styles={{
                  label: {
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  },
                }}
                title={`New ${file.title}`}
                size="lg"
                fz="caption_s"
                fw={500}
                c="black"
                tt="none"
              >
                {`New ${file.title}`}
              </Badge>
            );
          })}
        {Array.isArray(oldValue) &&
          oldValue.length > 0 &&
          oldValue.map((file, index) => (
            <Badge
              key={index}
              onClick={() => {
                downloadAuthFile(file?.file as string);
              }}
              color="gray"
              bg={theme.colors.orange[1]}
              radius={8}
              leftSection={
                <IconFileInvoice size={16} color={theme.colors.orange[10]} />
              }
              style={{
                cursor: 'pointer',
                borderColor: theme.colors.blue[7],
                borderWidth: '1px',
                maxWidth: rem(200),
              }}
              styles={{
                label: {
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                },
              }}
              title={`Old ${file.title}`}
              size="lg"
              fz="caption_s"
              fw={500}
              c="black"
              tt="none"
            >
              {`Old ${file.title}`}
            </Badge>
          ))}
      </Group>
    </>
  );
}
