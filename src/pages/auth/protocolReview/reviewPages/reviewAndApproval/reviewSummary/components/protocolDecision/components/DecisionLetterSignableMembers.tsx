import { IListReponse } from '@/interface/api.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useFetch from '@hooks/useFetch';
import {
  Avatar,
  Card,
  Group,
  Radio,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { IconInfoCircle } from '@tabler/icons-react';
import { getRoleDisplayLabel } from '@utils/irc.utils';
import { useParams } from 'react-router-dom';

interface ISignableMember {
  id: string;
  fullname: string;
  role: string;
  image: string;
}

export default function DecisionLetterSignableMembers({
  setValue,
  form,
}: {
  setValue: (val: string) => void;
  form: UseFormReturnType<{ signed_by: string }>;
}) {
  const { id } = useParams<ProtocolReviewParams>();

  const signableMembersQuery = useFetch<'get', IListReponse<ISignableMember>>(
    `/protocols/about/${id}/list-valid-approvers/`,
    'get',
    { enabled: !!id },
  );

  const signableMembers = signableMembersQuery.data?.data.results || [];
  const value = form.getValues().signed_by;
  const error = form.errors.signed_by;

  return (
    <Stack>
      <Radio.Group
        value={value}
        onChange={setValue}
        label="Select a signatory member"
      >
        <Stack gap="xs" mt="xs">
          {signableMembers.map((item) => (
            <Card
              key={item.id}
              withBorder
              radius="lg"
              shadow={value === item.id ? 'xs' : undefined}
              p="sm"
              onClick={() => setValue(item.id)}
              style={{
                cursor: 'pointer',
                borderColor:
                  value === item.id
                    ? 'var(--mantine-color-blue-6)'
                    : 'var(--mantine-color-gray-2)',
                transition: 'all 150ms ease',
                backgroundColor:
                  value === item.id ? 'var(--mantine-color-blue-0)' : 'white',
              }}
            >
              <Group align="center" justify="space-between">
                <Group>
                  <Avatar
                    color="blue"
                    radius="full"
                    name={item.fullname}
                    alt={item.fullname}
                    src={item.image}
                  />
                  <Stack gap={0}>
                    <Text fw={600} size="sm">
                      {item.fullname}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {item.role ? getRoleDisplayLabel(item.role) : '-'}
                    </Text>
                  </Stack>
                </Group>

                {value === item.id && (
                  <Radio.Indicator
                    checked
                    bg="blue.7"
                    classNames={{
                      indicator: 'text-[var(--mantine-color-blue-6)]',
                    }}
                  />
                )}
              </Group>
            </Card>
          ))}
        </Stack>
      </Radio.Group>
      {!!error && (
        <Group gap={rem(8)}>
          <ThemeIcon color="red" size={rem(16)} variant="transparent">
            <IconInfoCircle />
          </ThemeIcon>
          <Text color="red" fz="caption_m">
            {error}
          </Text>
        </Group>
      )}
    </Stack>
  );
}
