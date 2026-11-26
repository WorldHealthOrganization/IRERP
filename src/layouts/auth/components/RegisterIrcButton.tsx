import type { IRC } from '@/interface/irc.interface';
import { RootState } from '@/redux/store';
import { IRC_GET_STARTED } from '@/route-names';
import Navmenu from '@components/Navmenu';
import { usePlatformSettings } from '@hooks/useAppSettings';
import {
  Button,
  Group,
  HoverCard,
  rem,
  Text,
  useMantineTheme,
} from '@mantine/core';
import {
  IconClockHour3,
  IconOctagonMinus,
  IconRosetteDiscountCheckFilled,
  IconSitemap,
} from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { handleOpenDraftConfirmationModal } from './DraftConfirmationModal';

export default function RegisterButton({
  draftIrc,
  hasValidInstitution,
}: {
  draftIrc: IRC | undefined;
  hasValidInstitution: boolean;
}) {
  const theme = useMantineTheme();
  const navigate = useNavigate();
  const { settings } = usePlatformSettings();
  const isAlreadyIrcRegistered = useSelector(
    (state: RootState) => state.user?.profile?.has_already_created_irc,
  );
  const ircStatus = draftIrc?.irc_status;

  return (
    <>
      {hasValidInstitution ? (
        draftIrc && !draftIrc?.is_draft ? (
          <Navmenu
            path="/auth/my-irc"
            icon={<IconSitemap size={25} />}
            label={
              <Group gap="xs">
                <Text fz="caption_l" fw={500}>
                  Manage {settings?.erc_name}
                </Text>
                <Button
                  size={rem(24)}
                  radius="md"
                  px={rem(12)}
                  fw="caption_l"
                  bg={
                    ircStatus === 'pending_approval'
                      ? theme.colors.gray[1]
                      : ircStatus === 'active'
                        ? theme.colors.green[2]
                        : ircStatus === 'rejected'
                          ? theme.colors.red[2]
                          : theme.colors.gray[1]
                  }
                  variant="default"
                  leftSection={
                    ircStatus === 'pending_approval' ? (
                      <IconClockHour3 color="gray" size={15} />
                    ) : ircStatus === 'active' ? (
                      <IconRosetteDiscountCheckFilled
                        color={theme.colors.green[10]}
                        size={15}
                      />
                    ) : ircStatus === 'rejected' ? (
                      <IconOctagonMinus
                        color={theme.colors.red[10]}
                        size={15}
                      />
                    ) : (
                      <IconClockHour3 color="gray" size={15} />
                    )
                  }
                >
                  <Text
                    size="xs"
                    c={
                      ircStatus === 'pending_approval'
                        ? 'gray'
                        : ircStatus === 'active'
                          ? theme.colors.green[10]
                          : ircStatus === 'rejected'
                            ? theme.colors.red[10]
                            : 'gray'
                    }
                    fw={500}
                    ta="center"
                  >
                    {normalizeSnakeCase(ircStatus as string)}
                  </Text>
                </Button>
              </Group>
            }
          />
        ) : (
          <HoverCard
            width={200}
            shadow="md"
            radius="lg"
            withArrow
            disabled={!isAlreadyIrcRegistered}
          >
            <HoverCard.Target>
              <Button
                variant={isAlreadyIrcRegistered ? 'light' : 'filled'}
                c={isAlreadyIrcRegistered ? 'gray.5' : 'white'}
                onClick={() => {
                  if (isAlreadyIrcRegistered) return;
                  if (draftIrc) {
                    handleOpenDraftConfirmationModal({ draftIrc });
                  } else {
                    navigate(IRC_GET_STARTED);
                  }
                }}
              >
                {draftIrc?.is_draft
                  ? draftIrc?.is_new_irc
                    ? `Complete ${settings?.erc_name} Registration`
                    : `Complete ${settings?.erc_name} Onboarding`
                  : `Register ${settings?.erc_name}`}
              </Button>
            </HoverCard.Target>
            <HoverCard.Dropdown>
              <Text size="xs" c="dimmed">
                You've already registered an {settings?.erc_name}, so you can't
                register a new one.
              </Text>
            </HoverCard.Dropdown>
          </HoverCard>
        )
      ) : (
        <HoverCard width={300} shadow="md">
          <HoverCard.Target>
            <Button
              data-testid="register-irc-button"
              variant="light"
              classNames={{
                root: 'disabled:bg-[var(--mantine-color-gray-3)] text-[var(--mantine-color-gray-6)] cursor-not-allowed',
              }}
            >
              Register IRC
            </Button>
          </HoverCard.Target>
          <HoverCard.Dropdown>
            <Text size="xs" c="dimmed">
              Nationality mismatch or missing institute affiliation in your
              profile. Please update to proceed.
            </Text>
          </HoverCard.Dropdown>
        </HoverCard>
      )}
    </>
  );
}
