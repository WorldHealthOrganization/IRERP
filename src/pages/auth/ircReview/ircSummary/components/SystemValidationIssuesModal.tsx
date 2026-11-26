import { IListReponse } from '@/interface/api.interface';
import { TSystemValidationIssues } from '@/validations/systemIssues.validation';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import {
  ActionIcon,
  Badge,
  Card,
  Divider,
  Group,
  HoverCard,
  rem,
  ScrollAreaAutosize,
  Stack,
  Text,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconBolt, IconX } from '@tabler/icons-react';
import React from 'react';
import { useParams } from 'react-router-dom';

const SystemValidationIssuesModal = () => {
  const { id } = useParams();
  const systemValidationIssues = useFetch<
    'get',
    IListReponse<TSystemValidationIssues>
  >(`/irc/${id}/system-validation/`, 'get', {
    enabled: !!id,
  });
  const issues = systemValidationIssues?.data?.data?.results;
  const settings = usePlatformSettings();

  return (
    <Card p={'xs'} radius={'md'} bg="white">
      <ScrollAreaAutosize mah={rem(500)}>
        <Stack gap={rem(3)} pr={rem(16)}>
          <Group justify="space-between">
            <Text size="body_l" fw={500}>
              <Translation tkey="systemValidationIssueModal.title" />
            </Text>
            <ActionIcon
              variant="default"
              bg={'gray.1'}
              size={'sm'}
              onClick={() => modals.close('system-validation-issues')}
            >
              <IconX size={16} color="gray" />
            </ActionIcon>
          </Group>
          <Text fw={400} size="body_s" c={'dimmed'} mb={'sm'}>
            <Translation
              tkey="systemValidationIssueModal.description"
              options={{
                IRC: settings.settings?.erc_name
                  ? settings.settings?.erc_name
                  : 'IRC',
              }}
            />
          </Text>
          <Card radius={'md'} bg={'orange.0'} p={rem(16)}>
            {issues?.map((issue, index) => (
              <React.Fragment key={index}>
                <Group justify="space-between" align="flex-start">
                  <Text fw={400} size="caption_l">
                    {issue?.title}
                  </Text>
                  <HoverCard withArrow shadow="md" width={180}>
                    <HoverCard.Target>
                      <Badge
                        variant="default"
                        bg={'orange.2'}
                        leftSection={<IconBolt size={14} color="orange" />}
                        size="sm"
                        c={'orange'}
                      >
                        System-Flagged
                      </Badge>
                    </HoverCard.Target>
                    <HoverCard.Dropdown p={'xs'}>
                      <Text fw={300} size="caption_m" c={'dimmed'}>
                        This issue was automatically identified as part of
                        compliance checks.
                      </Text>
                    </HoverCard.Dropdown>
                  </HoverCard>
                </Group>
                {issue?.error.map((error, index) => (
                  <Text fw={400} key={index} size="body_s" c={'dimmed'}>
                    {error}
                  </Text>
                ))}
                {issues.length - 1 !== index && <Divider my={'sm'} />}
              </React.Fragment>
            ))}
          </Card>
        </Stack>
      </ScrollAreaAutosize>
    </Card>
  );
};
export default SystemValidationIssuesModal;
