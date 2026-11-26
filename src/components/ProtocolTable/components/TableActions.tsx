import {
  PROTOCOL_FORM_ROUTE_STEPS,
  PROTOCOL_FORM_SUBMISSION_TYPE,
  PROTOCOL_STATUS,
  ROLES,
} from '@/constants/protocols';
import { IProtocolListItem } from '@/interface/protocol.interface';
import { PROTOCOL_SUBMISSION_FORM_ROUTE } from '@/route-names';
import cax from '@libs/cax';
import downloadAuthFile from '@libs/downloadAuthFile';
import { ActionIcon, Button, Loader, Menu, ThemeIcon } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconArrowRight, IconDots, IconDownload } from '@tabler/icons-react';
import { getProtocolViewRoute } from '@utils/protocol.utils';
import { createRoutePath } from '@utils/route.utils';
import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import DeleteMenuItem from './DeleteMenuItem';

interface TableActionsProps {
  protocol: IProtocolListItem;
}

export default function TableActions({ protocol }: TableActionsProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { type } = useParams();
  const { status, role_in_protocol } = protocol;
  const isDraft = status === PROTOCOL_STATUS.DRAFT;
  const isMyProtocolTable = type === 'me';

  const handleDraftButton = (id: string) => {
    const draftPath = createRoutePath(
      {
        type: PROTOCOL_FORM_SUBMISSION_TYPE.INITIAL,
        step: PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH,
        id: id || '',
      },
      PROTOCOL_SUBMISSION_FORM_ROUTE,
    );
    navigate(draftPath);
  };

  const [isDownloadingPpt, setIsDownloadingPpt] = useState(false);
  const [menuOpened, setMenuOpened] = useState(false);
  const canDownloadPPT =
    status !== PROTOCOL_STATUS.DRAFT &&
    [
      ROLES.ADMIN_SECRETARY,
      ROLES.SECRETARY,
      ROLES.ASSISTANT_SECRETARY,
    ].includes(role_in_protocol);

  async function handleDownloadPpt() {
    setIsDownloadingPpt(true);
    try {
      const response = await cax().get(
        `/protocols/about/${protocol.id}/download-ppt/`,
      );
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

  const ActionButton = () => {
    return (
      <Button
        variant="transparent"
        c="dimmed"
        fw={400}
        size="sm"
        onClick={() =>
          isDraft
            ? handleDraftButton(protocol.id as string)
            : navigate(getProtocolViewRoute(protocol), {
                state: {
                  from: location.pathname + location.search,
                },
              })
        }
        rightSection={<IconArrowRight size={16} />}
        disabled={isDownloadingPpt}
        className="bg-transparent disabled:bg-transparent"
      >
        {isDraft ? 'Continue' : 'Details'}
      </Button>
    );
  };

  if (isMyProtocolTable) {
    return (
      <>
        <Menu position="bottom-end" offset={0} withArrow>
          <Menu.Target>
            <ThemeIcon
              className="cursor-pointer"
              variant="transparent"
              c="gray.7"
              bg="gray.0"
            >
              <IconDots size={20} />
            </ThemeIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item className="p-0">
              <ActionButton />
            </Menu.Item>
            {isDraft && role_in_protocol === ROLES.SUBMITTER && (
              <DeleteMenuItem protocol={protocol} />
            )}
          </Menu.Dropdown>
        </Menu>
      </>
    );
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
          <ActionButton />
        </Menu.Item>
        {canDownloadPPT && (
          <Menu.Item className="p-0" closeMenuOnClick={false}>
            <Button
              variant="transparent"
              c="dimmed"
              fw={400}
              size="sm"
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
