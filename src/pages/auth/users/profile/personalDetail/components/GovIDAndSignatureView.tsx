import { TUser } from '@/validations/user.validation';
import Translation from '@components/Translation';
import downloadAuthFile from '@libs/downloadAuthFile';
import { Badge, Group, rem, Stack, Text } from '@mantine/core';
import { IconFileDescription } from '@tabler/icons-react';

export default function GovIDAndSignatureView({ data }: { data: TUser }) {
  return (
    <>
      <Stack mt={14} gap={rem(4)}>
        <Text fz="body_m" fw={600}>
          <Translation tkey="userProfile.sectionSubTitle.government_id" />
        </Text>
        <Group>
          {Array.isArray(data?.government_id) && data?.government_id?.length > 0
            ? data?.government_id?.map((file, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  color="gray"
                  bg="white"
                  radius="md"
                  size="lg"
                  leftSection={<IconFileDescription size={16} color="blue" />}
                  style={{
                    cursor: 'pointer',
                    borderColor: '#DEE0E3',
                    borderWidth: '2px',
                  }}
                  onClick={() => {
                    downloadAuthFile(file?.file, 'preview', file?.title);
                  }}
                >
                  <Text size="xs" fw={500} c="black" tt="none">
                    {file?.title ?? '-'}
                  </Text>
                </Badge>
              ))
            : '-'}
        </Group>
      </Stack>
      <Stack mt={14} gap={rem(4)}>
        <Text fz="body_m" fw={600}>
          <Translation tkey="userProfile.sectionSubTitle.signature" />
        </Text>
        <Group>
          {Array.isArray(data?.file_signature) &&
          data?.file_signature?.length > 0
            ? data?.file_signature?.map((file, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  color="gray"
                  bg="white"
                  radius="md"
                  size="lg"
                  leftSection={<IconFileDescription size={16} color="blue" />}
                  style={{
                    cursor: 'pointer',
                    borderColor: '#DEE0E3',
                    borderWidth: '2px',
                  }}
                  onClick={() => {
                    downloadAuthFile(file?.file, 'preview', file?.title);
                  }}
                >
                  <Text size="xs" fw={500} c="black" tt="none">
                    {file?.title ?? '-'}
                  </Text>
                </Badge>
              ))
            : '-'}
        </Group>
      </Stack>
    </>
  );
}
