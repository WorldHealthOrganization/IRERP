import { IResponse } from '@/interface/api.interface';
import type {
  IDecisionLetterTemplate,
  IDecisionLetterTemplatePayload,
  IDecisionLetterTemplateVariable,
} from '@/interface/irc-configuration.interface';
import FormElements from '@components/Form/Elements';
import useFetch from '@hooks/useFetch';
import { ircQueryOption } from '@hooks/useIrc';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Divider,
  Group,
  Paper,
  rem,
  ScrollArea,
  Stack,
  Text,
  UnstyledButton,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconClick, IconCopy, IconX } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

const DECISION_LETTER_MODAL_ID = 'irc-decision-letter-template';
const PREVIEW_MODAL_ID = 'irc-decision-letter-preview';
const TEMPLATE_KEY = 'protocol_decision_letter';

export default function DecisionLetterTemplate() {
  const { id } = useParams();
  const [template, setTemplate] = useState<string>('');

  const { data: defaultTemplateData } = useFetch<
    'get',
    IResponse<IDecisionLetterTemplate>
  >(`letter-templates/by-key/${TEMPLATE_KEY}/?irc=${id}`, 'get');

  const { data: variablesData } = useFetch<
    'get',
    IResponse<IDecisionLetterTemplateVariable[]>
  >(`letter-templates/available-vars/?template_key=${TEMPLATE_KEY}`, 'get');

  const variables: IDecisionLetterTemplateVariable[] =
    variablesData?.data ?? [];

  useEffect(() => {
    if (defaultTemplateData?.data) {
      setTemplate(defaultTemplateData.data.body || '');
    }
  }, [defaultTemplateData?.data]);

  const templateMutation = useFetch<
    'patch',
    IResponse<IDecisionLetterTemplate>,
    IDecisionLetterTemplatePayload
  >(`letter-templates/by-key/${TEMPLATE_KEY}/?irc=${id}`, 'patch');

  const previewQuery = useFetch<'get', IResponse<{ html: string }>>(
    `letter-templates/by-key/${TEMPLATE_KEY}/preview/?irc=${id}`,
    'get',
    { enabled: false },
  );

  function handleCopyVariable(key: string) {
    const variable = `{{${key}}}`;
    navigator.clipboard.writeText(variable);
    notifications.show({
      color: 'green',
      title: 'Copied',
      message: `${variable} copied to clipboard`,
    });
  }

  function handleSubmit() {
    try {
      templateMutation.mutate(
        { body: template },
        {
          onSuccess: () => {
            queryClient.refetchQueries(ircQueryOption(id as ID));
            modals.close(DECISION_LETTER_MODAL_ID);
            notifications.show({
              color: 'green',
              title: 'Success',
              message: 'Decision letter template saved successfully',
            });
          },
        },
      );
    } catch (err) {
      toastError(err as never);
    }
  }

  async function _handlePreview() {
    try {
      const result = await previewQuery.refetch();
      if (result.data?.data?.html) {
        modals.open({
          modalId: PREVIEW_MODAL_ID,
          withCloseButton: false,
          size: rem(800),
          centered: true,
          children: (
            <Stack gap={rem(16)}>
              <Group justify="space-between" w="full">
                <Text fz="body_m" fw={500}>
                  Decision Letter Preview
                </Text>
                <ActionIcon
                  variant="subtle"
                  bg="gray.1"
                  c="gray"
                  radius="lg"
                  p={rem(4)}
                  onClick={() => modals.close(PREVIEW_MODAL_ID)}
                >
                  <IconX size={rem(16)} />
                </ActionIcon>
              </Group>
              <Divider />
              <Paper
                withBorder
                radius="md"
                p="lg"
                mih={rem(400)}
                style={{ overflow: 'auto' }}
                dangerouslySetInnerHTML={{ __html: result.data.data?.html }}
              />
              <Group justify="flex-end" w="full">
                <Button
                  variant="default"
                  fw={500}
                  fz="caption_l"
                  size="sm"
                  onClick={() => modals.close(PREVIEW_MODAL_ID)}
                >
                  Close
                </Button>
              </Group>
            </Stack>
          ),
        });
      }
    } catch (err) {
      toastError(err as never);
    }
  }

  return (
    <Stack gap={rem(16)}>
      <Group justify="space-between" w="full">
        <Stack gap={0}>
          <Text fz="body_m" fw={500}>
            Configure Decision Letter Template
          </Text>
          <Text fz="caption_l" c="dimmed" fw={400}>
            Design the template for the IRC decision letter. Use variables below
            to insert dynamic values.
          </Text>
        </Stack>
        <ActionIcon
          variant="subtle"
          bg="gray.1"
          c="gray"
          radius="lg"
          p={rem(4)}
          onClick={() => modals.close(DECISION_LETTER_MODAL_ID)}
        >
          <IconX size={rem(16)} />
        </ActionIcon>
      </Group>

      <Divider />

      <Group align="flex-start" gap="lg" wrap="nowrap" w="full">
        <div style={{ flex: 1, minWidth: 0 }}>
          <FormElements
            type="rich-text"
            id="decision_letter_template"
            label="Decision Letter Template"
            withToolbar
            minHeight={rem(450)}
            maxHeight={rem(450)}
            value={template}
            onChange={(v: string) => setTemplate(v)}
          />
        </div>

        <div style={{ width: rem(240), flexShrink: 0 }}>
          <Stack gap={rem(6)}>
            <Text fz="caption_m" fw={500} c="dimmed">
              Available Variables
            </Text>
            <Paper withBorder radius="md" bg="gray.0" p={rem(4)}>
              <ScrollArea.Autosize
                mah={rem(460)}
                type="hover"
                scrollbarSize={6}
              >
                <Stack gap={6} p={rem(4)}>
                  {variables.map((item) => (
                    <UnstyledButton
                      key={item.key}
                      onClick={() => handleCopyVariable(item.key)}
                      w="100%"
                    >
                      <Paper
                        px="sm"
                        py={8}
                        radius="sm"
                        withBorder
                        bg="white"
                        style={{ cursor: 'pointer' }}
                      >
                        <Group gap="xs" justify="space-between" wrap="nowrap">
                          <Stack gap={2} style={{ minWidth: 0 }}>
                            <Text
                              fz="xs"
                              fw={700}
                              c="blue.7"
                              ff="monospace"
                              truncate
                            >
                              {`{{${item.key}}}`}
                            </Text>
                            <Text fz={11} c="gray.6" fw={500} truncate>
                              {item.label}
                            </Text>
                          </Stack>
                          <IconCopy
                            size={14}
                            color="var(--mantine-color-gray-5)"
                            style={{ flexShrink: 0 }}
                          />
                        </Group>
                      </Paper>
                    </UnstyledButton>
                  ))}
                  {variables.length === 0 && (
                    <Text fz="xs" c="gray.5" ta="center" py="xl">
                      No variables available
                    </Text>
                  )}
                </Stack>
              </ScrollArea.Autosize>
            </Paper>
            <Group gap={4} justify="center">
              <IconClick size={12} color="var(--mantine-color-gray-5)" />
              <Text fz={10} c="gray.5" fs="italic">
                Click to copy variable
              </Text>
            </Group>
          </Stack>
        </div>
      </Group>

      <Group justify="flex-end" gap={rem(8)} w="full">
        <Button
          variant="default"
          fw={500}
          fz="caption_l"
          type="button"
          size="sm"
          onClick={() => modals.close(DECISION_LETTER_MODAL_ID)}
        >
          Cancel
        </Button>
        {/* <Button
          variant="outline"
          fw={500}
          fz="caption_l"
          type="button"
          size="sm"
          onClick={handlePreview}
          disabled={previewQuery.isFetching}
        >
          Preview
        </Button> */}
        <Button
          variant="filled"
          fw={500}
          fz="caption_l"
          type="button"
          size="sm"
          onClick={handleSubmit}
          disabled={templateMutation.isPending}
        >
          Save Changes
        </Button>
      </Group>
    </Stack>
  );
}

export function openDecisionLetterTemplateModal() {
  modals.open({
    modalId: DECISION_LETTER_MODAL_ID,
    withCloseButton: false,
    size: rem(1050),
    centered: true,
    children: <DecisionLetterTemplate />,
  });
}
