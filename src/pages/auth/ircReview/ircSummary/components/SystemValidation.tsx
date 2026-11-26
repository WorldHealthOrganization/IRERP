import { IListReponse } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import { TSystemValidationIssues } from '@/validations/systemIssues.validation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import {
  Badge,
  Card,
  Flex,
  Group,
  HoverCard,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { IconBolt, IconInfoCircle } from '@tabler/icons-react';
import { useRolePermission } from '@utils/rolePermissions';
import { useNavigate, useParams } from 'react-router-dom';

export default function SystemValidation({ irc }: { irc: IRC }) {
  const theme = useMantineTheme();
  const navigate = useNavigate();
  const { id } = useParams();
  const { checkPermission } = useRolePermission({ ircId: id });
  const { settings } = usePlatformSettings();
  const systemValidationIssues = useFetch<
    'get',
    IListReponse<TSystemValidationIssues>
  >(`/irc/${id}/system-validation/`, 'get', {
    enabled: !!id,
  });

  const type =
    irc?.status === 'active' && !irc?.under_renewal ? 'update' : 'system-flag';

  return (
    <Card
      bg={'orange.0'}
      radius={'lg'}
      p={'xs'}
      style={{
        border: `1px solid ${theme.colors.orange[7]}`,
      }}
      mb={rem(16)}
    >
      <Text mb={rem(8)} fw={500} c={theme.colors.orange[10]} size="caption_l">
        Action Required
      </Text>
      <Flex gap="xs">
        <IconInfoCircle size={20} color="gray" />
        <Stack gap={0} mb="xs">
          <Text fz={'caption_m'} fs="italic" fw={400} c="dimmed">
            These items require action from individual members of the{' '}
            {settings?.erc_name}
          </Text>
          <Text fz={'caption_m'} fw={400} fs="italic" c="dimmed">
            Notifications have been sent to the respective members to resolve
            these issues
          </Text>
        </Stack>
      </Flex>
      <Card bg="orange.1" radius="md" p={rem(16)} shadow="none">
        <Stack>
          {Array.isArray(systemValidationIssues.data?.data.results) &&
            systemValidationIssues.data?.data?.results.length > 0 &&
            systemValidationIssues.data?.data?.results.map((issue, i) => (
              <Group
                key={i}
                justify="space-between"
                align="flex-start"
                className="overflow-hidden flex-nowrap"
                w="full"
              >
                <Stack gap={0} miw={0} w="full">
                  <Text
                    fz="caption_l"
                    fw={500}
                    className="text-wrap"
                    title={issue.title}
                  >
                    {issue.title}
                  </Text>

                  {Array.isArray(issue.error) && issue.error.length > 0 && (
                    <Stack gap={0}>
                      {issue.error.map((item, idx) => (
                        <Text
                          key={idx}
                          fz="body_s"
                          c="dimmed"
                          className="text-wrap"
                          title={item}
                        >
                          "{item}"
                        </Text>
                      ))}
                    </Stack>
                  )}
                </Stack>

                <HoverCard withArrow shadow="md" width={200}>
                  <HoverCard.Target>
                    <Badge
                      variant="default"
                      bg="orange.2"
                      leftSection={<IconBolt size={14} color="orange" />}
                      size="sm"
                      c="orange"
                      tt="none"
                      className="cursor-pointer flex-shrink-0 whitespace-nowrap"
                      w={rem(130)}
                      onClick={() => {
                        if (!checkPermission(['admin', 'secretary_admin']))
                          return;
                        navigate(`/irc/${type}/irc-membership`);
                      }}
                    >
                      System-Flagged
                    </Badge>
                  </HoverCard.Target>
                  <HoverCard.Dropdown p="xs">
                    <Text fw={300} size="xs" c="gray" fz="caption_m">
                      This issue was automatically detected by the system based
                      on validation criteria.
                    </Text>
                  </HoverCard.Dropdown>
                </HoverCard>
              </Group>
            ))}
        </Stack>
      </Card>
    </Card>
  );
}
