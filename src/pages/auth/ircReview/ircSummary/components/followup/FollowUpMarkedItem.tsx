import { TFollowUps } from '@/validations/followup.validation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import {
  Card,
  Flex,
  Group,
  rem,
  Skeleton,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { isNotEmptyArray } from '@utils/array.utils';
import { useRolePermission } from '@utils/rolePermissions';
import { useParams } from 'react-router-dom';
import FollowUpAction from './components/FollowUpAction';

const FollowUpMarkedItem = ({
  followUps,
  isFollowUpsLoading = true,
}: {
  followUps: TFollowUps[];
  isFollowUpsLoading?: boolean;
}) => {
  const theme = useMantineTheme();
  const { id } = useParams();
  const { checkPermission, isSuperAdmin } = useRolePermission({ ircId: id });
  const { settings } = usePlatformSettings();

  if (!isNotEmptyArray(followUps)) return;

  return (
    <Stack gap={rem(0)}>
      {isSuperAdmin && (
        <Stack gap={rem(4)}>
          <Text fz={'body_l'} fw={500}>
            Follow-Up Actions for {settings?.erc_name} Admin
          </Text>
          <Text fz="body_s" mb="md" c="dimmed">
            Use this section to list the actions the {settings?.erc_name} Admin
            needs to complete for this submission. Add, edit, or update items as
            necessary. Once finalized, send the list to the {settings?.erc_name}{' '}
            Admin for their review ands resolution.
          </Text>
        </Stack>
      )}
      <Card
        bg={'orange.1'}
        radius={'lg'}
        p={'xs'}
        withBorder
        style={{ borderWidth: 2, borderColor: theme.colors.orange[3] }}
      >
        <Stack gap={rem(6)}>
          <Text fw={500} c={theme.colors.orange[7]} fz="caption_l">
            Action Required by {settings?.erc_name} Admin
          </Text>
          <Stack gap={rem(8)}>
            {followUps?.map((item, index) => (
              <Skeleton
                data-testid="followup-action"
                visible={isFollowUpsLoading}
                key={index}
              >
                <Card bg={'white'} radius={'md'} p={'xs'} key={index}>
                  <Group justify="space-between">
                    <Text fw={600} size="body_s">
                      {item?.fields[0]?.field_title}
                    </Text>
                    <FollowUpAction data={item} />
                  </Group>
                  <Flex
                    flex={1}
                    gap={rem(2)}
                    miw={0}
                    direction="column"
                    wrap="wrap"
                  >
                    <Text
                      fw={400}
                      size="body_s"
                      c="gray"
                      w={'100%'}
                      style={{
                        textWrap: 'wrap',
                        overflowWrap: 'break-word',
                        wordBreak: 'break-word',
                      }}
                    >
                      {checkPermission(['super_admin'])
                        ? item?.status === 'pending'
                          ? item?.content
                          : item?.irc_feedback
                        : checkPermission(['admin', 'secretary_admin'])
                          ? item?.status === 'pending'
                            ? item?.content
                            : item?.irc_feedback
                          : null}
                    </Text>
                  </Flex>
                </Card>
              </Skeleton>
            ))}
          </Stack>
        </Stack>
      </Card>
    </Stack>
  );
};

export default FollowUpMarkedItem;
