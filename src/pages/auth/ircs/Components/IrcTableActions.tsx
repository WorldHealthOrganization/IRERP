import { IListReponse } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import { AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE } from '@/route-names';
import { IRCListItem } from '@/validations/irc.validation';
import useFetch from '@hooks/useFetch';
import useFilter from '@hooks/useFilter';
import cax from '@libs/cax';
import downloadAuthFile from '@libs/downloadAuthFile';
import { ActionIcon, Button, Loader, Menu } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconArrowRight, IconDots, IconDownload } from '@tabler/icons-react';
import { createRoutePath } from '@utils/route.utils';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface IrcTableActionsProps {
  irc: IRCListItem;
}

export default function IrcTableActions({ irc }: IrcTableActionsProps) {
  const navigate = useNavigate();
  const [isDownloadingPpt, setIsDownloadingPpt] = useState(false);
  const [menuOpened, setMenuOpened] = useState(false);
  const { filters } = useFilter({});

  const ircMutation = useFetch<'post', IListReponse<IRC>>(
    `irc/${irc.id}/accessed`,
    'post',
  );
  const canDownloadPPT = irc.status !== 'draft';

  async function handleDownloadPpt() {
    setIsDownloadingPpt(true);
    try {
      const response = await cax().get(`/irc/${irc.id}/download-ppt/`);
      const downloadUrl = response?.data?.data?.download_url;
      if (downloadUrl) {
        downloadAuthFile(downloadUrl, 'download');
      }
    } catch {
      notifications.show({
        title: 'Download Failed',
        message: 'Failed to download PPT',
      });
    } finally {
      setIsDownloadingPpt(false);
      setMenuOpened(false);
    }
  }

  return (
    <Menu
      position="bottom-end"
      offset={0}
      withArrow
      opened={menuOpened}
      onChange={setMenuOpened}
    >
      <Menu.Target>
        <ActionIcon variant="subtle" color="gray">
          <IconDots size={20} />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item className="p-0">
          <Button
            size="compact-sm"
            variant="transparent"
            c="dimmed"
            className="bg-transparent disabled:bg-transparent"
            fw={500}
            rightSection={<IconArrowRight size={14} />}
            disabled={isDownloadingPpt}
            onClick={() => {
              ircMutation.mutate({});
              navigate(
                createRoutePath(
                  {
                    id: String(irc.id),
                    type: 'summary',
                  },
                  AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE,
                ),
                {
                  state: { allIrcFilters: filters },
                },
              );
            }}
          >
            Details
          </Button>
        </Menu.Item>
        {canDownloadPPT && (
          <Menu.Item className="p-0" closeMenuOnClick={false}>
            <Button
              variant="transparent"
              c="dimmed"
              fw={400}
              size="compact-sm"
              onClick={handleDownloadPpt}
              rightSection={
                isDownloadingPpt ? (
                  <Loader size={16} />
                ) : (
                  <IconDownload size={16} />
                )
              }
              disabled={isDownloadingPpt}
            >
              Download PPT
            </Button>
          </Menu.Item>
        )}
      </Menu.Dropdown>
    </Menu>
  );
}
