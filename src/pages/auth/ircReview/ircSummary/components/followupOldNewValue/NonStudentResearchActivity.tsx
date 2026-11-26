import { TFollowUps } from '@/validations/followup.validation';
import { TFile } from '@/validations/misc.validation';
import downloadAuthFile from '@libs/downloadAuthFile';
import { Badge, Box, Group, Text, useMantineTheme } from '@mantine/core';
import { IconFileInvoice } from '@tabler/icons-react';
import { isNotEmptyArray } from '@utils/array.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';

export const NonStudentResearchActivityOldNewValue = ({
  data,
}: {
  data: TFollowUps;
}) => {
  const theme = useMantineTheme();

  return (
    <>
      {data?.fields?.map((f, index) => {
        return (
          <Group
            gap={0}
            key={index}
            wrap="wrap"
            data-testid={`field-group-${f.field_name}`}
          >
            <Text
              size="caption_m"
              fw={400}
              data-testid={`field-label-${f.field_name}`}
            >
              {f?.field_name === 'research_documents'
                ? 'Proof of research completed'
                : normalizeSnakeCase(f?.field_name as string)}
              {' - '}
            </Text>
            <Box data-testid={`field-value-container-${f.field_name}`}>
              {f?.field_name === 'research_documents' ? (
                <Group gap="xs" ml={'xs'} data-testid="document-badges-group">
                  {JSON.stringify(
                    f?.updated_value?.[f?.field_name as string],
                  ) !== 'null' &&
                    JSON.stringify(
                      f?.updated_value?.[f?.field_name as string],
                    ) !== '{}' &&
                    JSON.stringify(
                      f?.updated_value?.[f?.field_name as string],
                    ) !== 'undefined' && (
                      <Badge
                        data-testid={`new-document-badge-${f.field_name}`}
                        onClick={() => {
                          downloadAuthFile(
                            Array.isArray(
                              f?.updated_value?.[f?.field_name as string],
                            )
                              ? // @ts-expect-error type issues fix later
                                f?.updated_value?.[f?.field_name as string]?.[0]
                                  ?.file
                              : ((
                                  f?.updated_value?.[
                                    f?.field_name as string
                                  ] as unknown as TFile
                                )?.file as string),
                          );
                        }}
                        radius={8}
                        bg={theme.colors.blue[1]}
                        leftSection={
                          <IconFileInvoice
                            size={16}
                            color={theme.colors.blue[10]}
                          />
                        }
                        style={{
                          cursor: 'pointer',
                          borderColor: theme.colors.blue[7],
                          borderWidth: '1px',
                        }}
                        size="lg"
                        fz={'caption_s'}
                        fw={500}
                        c={'black'}
                        tt={'none'}
                      >
                        New {normalizeSnakeCase(f?.field_name as string)}
                      </Badge>
                    )}
                  {isNotEmptyArray(f?.value?.[f?.field_name as string]) && (
                    <Badge
                      data-testid={`old-document-badge-${f.field_name}`}
                      onClick={() => {
                        downloadAuthFile(
                          Array.isArray(f?.value?.[f?.field_name as string])
                            ? // @ts-expect-error type issues fix later
                              f?.value?.[f?.field_name as string]?.[0]?.file
                            : ((
                                f?.value?.[
                                  f?.field_name as string
                                ] as unknown as TFile
                              )?.file as string),
                        );
                      }}
                      color="gray"
                      bg={theme.colors.orange[1]}
                      radius={8}
                      leftSection={
                        <IconFileInvoice
                          size={16}
                          color={theme.colors.orange[10]}
                        />
                      }
                      style={{
                        cursor: 'pointer',
                        borderColor: theme.colors.orange[7],
                        borderWidth: '1px',
                      }}
                      size="lg"
                      fz={'caption_s'}
                      fw={500}
                      c={'black'}
                      tt={'none'}
                    >
                      Old {normalizeSnakeCase(f?.field_name as string)}
                    </Badge>
                  )}
                </Group>
              ) : (
                <Group gap="xs" ml="xs" data-testid="text-values-group">
                  {String(f?.updated_value?.[f?.field_name as string]) &&
                    String(f?.updated_value?.[f?.field_name as string]) !==
                      'null' &&
                    String(f?.updated_value?.[f?.field_name as string]) !==
                      'undefined' && (
                      <Text
                        size="caption_m"
                        fw={400}
                        c="gray"
                        data-testid={`new-text-value-${f.field_name}`}
                      >
                        {normalizeSnakeCase(
                          String(f?.updated_value?.[f?.field_name as string]),
                        )}{' '}
                      </Text>
                    )}
                  {String(f?.value?.[f?.field_name as string]) &&
                    String(f?.value?.[f?.field_name as string]) !== 'null' &&
                    String(f?.updated_value?.[f?.field_name as string]) !==
                      'undefined' && (
                      <Text
                        size="caption_m"
                        fw={400}
                        c="gray"
                        style={{ textDecoration: 'line-through' }}
                        data-testid={`old-text-value-${f.field_name}`}
                      >
                        {normalizeSnakeCase(
                          String(f?.value?.[f?.field_name as string]),
                        )}
                      </Text>
                    )}
                </Group>
              )}
            </Box>
          </Group>
        );
      })}
    </>
  );
};
