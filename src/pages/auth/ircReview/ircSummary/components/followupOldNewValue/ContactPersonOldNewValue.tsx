import { TFollowUps } from '@/validations/followup.validation';
import { Group, Stack, Text } from '@mantine/core';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';

export default function ContactPersonOldNewValue({
  data,
}: {
  data: TFollowUps;
}) {
  const fieldOrder = [
    'first_name',
    'middle_name',
    'last_name',
    'honorific',
    'email',
    'phone',
    'is_primary_contact_same_with_hod',
  ];

  return (
    <>
      <Stack gap={0} w="full">
        {data?.fields
          ?.slice()
          .sort(
            (a, b) =>
              fieldOrder.indexOf(a?.field_name as string) -
              fieldOrder.indexOf(b?.field_name as string),
          )
          ?.map((f, i) => {
            return (
              <Group gap={0} w="full" key={i}>
                <Text
                  size="caption_m"
                  w="full"
                  style={{
                    wordBreak: 'break-word',
                  }}
                  fw={400}
                >
                  {f?.field_name === 'honorific'
                    ? 'Designation'
                    : normalizeSnakeCase(f?.field_name as string)}
                  {' - '}
                  <Text
                    component="span"
                    size="caption_m"
                    style={{
                      wordBreak: 'break-word',
                    }}
                    fw={400}
                    c="gray"
                  >
                    {!!f?.updated_value &&
                      (f?.field_name === 'is_primary_contact_same_with_hod'
                        ? f?.updated_value?.[f?.field_name as string]
                        : normalizeSnakeCase(
                            String(f?.updated_value?.[f?.field_name as string]),
                          ))}{' '}
                    <Text
                      component="span"
                      size="caption_m"
                      fw={400}
                      c="gray"
                      style={{
                        textDecoration: 'line-through',
                        wordBreak: 'break-word',
                      }}
                    >
                      {!!f?.value &&
                        (f?.field_name === 'is_primary_contact_same_with_hod'
                          ? f?.value?.[f?.field_name as string]
                          : normalizeSnakeCase(
                              String(f?.value?.[f?.field_name as string]),
                            ))}{' '}
                    </Text>
                  </Text>
                </Text>
              </Group>
            );
          })}
      </Stack>
    </>
  );
}
