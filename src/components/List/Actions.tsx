import useFetch from '@hooks/useFetch';
import {
  ActionIcon,
  ActionIconProps,
  Button,
  Group,
  Tooltip,
  useMantineTheme,
} from '@mantine/core';
import { IconEdit, IconTrash } from '@tabler/icons-react';
import React from 'react';
import { NavigateFunction, useNavigate } from 'react-router-dom';

interface ActionProps extends Omit<ActionIconProps, 'onClick'> {
  icon?: React.ReactNode;
  // The action's useMutation `mutate`, called with the request body
  onClick?: (_props: { mutate: (variables: unknown) => void }) => void;
  tooltip?: string;
  type: 'edit' | 'delete' | 'view' | 'custom';
  options?: {
    url: string;
    method: 'post' | 'patch' | 'delete';
    data?: Record<string, unknown>;
  };
}

interface ActionOptions extends ActionProps {
  id: string;
}

interface ActionsProps {
  actions: (
    | (({ navigate }: { navigate: NavigateFunction }) => ActionOptions)
    | ActionOptions
  )[];
}

function Action({
  icon,
  onClick: onClickHandler,
  tooltip,
  type,
  options,
  ...props
}: ActionProps) {
  const theme = useMantineTheme();
  const actionMutation = useFetch(
    options?.url || '',
    options?.method || 'patch',
    {
      enabled: !!options,
    },
  );
  function onClick() {
    // useFetch returns a mutation for non-GET methods; GET actions get a no-op
    onClickHandler?.({
      mutate:
        actionMutation && 'mutate' in actionMutation
          ? actionMutation.mutate
          : () => {},
    });
  }

  switch (type) {
    case 'edit':
      return (
        <Button
          variant="filled"
          size="compact-xs"
          radius="md"
          bg="blue.1"
          c="blue.10"
          onClick={onClick}
          leftSection={<IconEdit color={theme.colors.blue[10]} size={14} />}
        >
          Edit
        </Button>
      );
    case 'delete':
      return (
        <Button
          fz="caption_m"
          variant="filled"
          size="compact-xs"
          radius="md"
          bg="red.2"
          c="red.7"
          onClick={onClick}
          leftSection={<IconTrash color="red" size={14} />}
        >
          Delete
        </Button>
      );

    default:
      return (
        <ActionIcon
          onClick={onClick}
          size="sm"
          variant="transparent"
          {...props}
        >
          <Tooltip label={tooltip}>{icon}</Tooltip>
        </ActionIcon>
      );
  }
}

export default function Actions({ actions }: ActionsProps) {
  const navigate = useNavigate();
  return (
    <Group>
      {actions.map((action) => {
        if (typeof action === 'function') {
          const actionProps = action({ navigate });
          return <Action key={actionProps.id} {...actionProps} />;
        }
        return <Action key={action.id} {...action} />;
      })}
    </Group>
  );
}
