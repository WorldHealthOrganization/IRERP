import { IListReponse } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import { IProtocolForm } from '@/interface/protocol.interface';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import { Badge, Card, Group, rem, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { useDisclosure } from '@mantine/hooks';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import {
  IconBuildings,
  IconChevronDown,
  IconChevronUp,
} from '@tabler/icons-react';
import { InstitutionIRCsSkeleton } from './InstitutionIRCsSkeleton';

const { useProtocolFormContext } = protocolForm;
export default function InstitutionIRCs({ index }: { index: number }) {
  const [opened, { toggle }] = useDisclosure(false);
  const ChevronIcon = opened ? IconChevronDown : IconChevronUp;
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const institutionId =
    form?.getValues().implementation_plan?.site_institutions?.[index]
      ?.institution;

  const isValidId =
    typeof institutionId === 'number' ||
    (typeof institutionId === 'string' && !isNaN(Number(institutionId)));

  const enabled =
    institutionId !== 'null' &&
    institutionId !== '' &&
    institutionId !== 'undefined' &&
    isValidId;

  const institutionIRCsQueryData = useFetch<'get', IListReponse<IRC>>(
    `/irc/?institution=${institutionId}&is_draft=false&status=active`,
    'get',
    {
      enabled: enabled,
    },
  );
  if (!institutionId) return;
  if (institutionIRCsQueryData?.isLoading) return <InstitutionIRCsSkeleton />;

  const institutionIRCs: IRC[] =
    institutionIRCsQueryData?.data?.data?.results ?? [];

  return (
    <>
      <Group gap={4} my={rem(8)}>
        <Text
          c="blue"
          size="sm"
          fw={500}
          className="underline cursor-pointer"
          onClick={toggle}
        >
          <Translation tkey="protocols.steps.implementationPlan.researchSites.institutionIRCs.title" />
        </Text>
        <Badge variant="light" radius="sm" bg="blue.2" c="blue" px={rem(4)}>
          {institutionIRCs?.length}
        </Badge>
        <ChevronIcon
          size={16}
          stroke={2}
          color="gray"
          cursor="pointer"
          onClick={toggle}
        />
      </Group>

      {opened && !!institutionIRCs?.length && (
        <>
          <Card bg="gray.3" w="full" radius="md">
            <Stack gap="sm" w="full">
              {institutionIRCs?.map((institution, i) => (
                <Group justify="space-between" w="full" key={i}>
                  <Group gap={rem(8)}>
                    <IconBuildings size={16} color="gray" />
                    <Text
                      size="sm"
                      c="gray.7"
                      fw={500}
                      truncate
                      title={institution?.name}
                    >
                      {institution?.name ?? '-'}
                    </Text>
                  </Group>
                  <Badge variant="light" c="gray.7" fw={600}>
                    {institution?.address?.country ?? '-'}
                  </Badge>
                </Group>
              ))}
            </Stack>
          </Card>
        </>
      )}
    </>
  );
}
