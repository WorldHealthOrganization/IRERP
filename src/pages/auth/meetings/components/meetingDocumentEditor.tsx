import { IResponse } from '@/interface/api.interface';
import FormElements from '@components/Form/Elements';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import {
  Alert,
  Badge,
  Button,
  Group,
  Loader,
  Paper,
  Stack,
  Text,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconDeviceFloppy, IconRefresh } from '@tabler/icons-react';
import { toastApiError } from '@utils/api.utils';
import { formatDateTime } from '@utils/date.utils';
import { useEffect, useState } from 'react';
import { IMeetingDocumentDraft } from '../meeting.interface';

interface IMeetingDocumentEditorProps {
  // agenda-draft/ or minutes-draft/ endpoint of the meeting
  url: string;
  meetingId: ID;
  title: string;
  description: string;
  onDirtyChange?: (dirty: boolean) => void;
  onSaved?: () => void;
  outOfDate?: boolean;
}

/**
 * The agenda or minutes of a meeting, generated from the template, for the secretary to
 * edit and save before the meeting is scheduled or completed.
 */
export default function MeetingDocumentEditor({
  url,
  meetingId,
  title,
  description,
  onDirtyChange,
  onSaved,
  outOfDate = false,
}: IMeetingDocumentEditorProps) {
  const draftQuery = useFetch<'get', IResponse<IMeetingDocumentDraft>>(
    url,
    'get',
  );
  const draft = draftQuery.data?.data;
  const isMinutes = url.includes('minutes-draft');
  const [html, setHtml] = useState<string | null>(null);
  const [savedHtml, setSavedHtml] = useState<string | null>(null);

  const [loadedTemplate, setLoadedTemplate] = useState<string | null>(null);

  // Load the document once; later refetches must not overwrite edits or a saved
  // document. A generated one nobody touched follows the latest details.
  useEffect(() => {
    if (!draft) return;
    if (html === null) {
      setHtml(draft.html);
      setSavedHtml(draft.saved ? draft.html : null);
      setLoadedTemplate(draft.saved ? null : draft.template_html);
    } else if (
      !draft.saved &&
      savedHtml === null &&
      html === loadedTemplate &&
      draft.template_html !== loadedTemplate
    ) {
      setHtml(draft.template_html);
      setLoadedTemplate(draft.template_html);
    }
  }, [draft, html, savedHtml, loadedTemplate]);

  const isDirty = html !== null && html !== savedHtml;
  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const saveDraft = useFetch<'post', { html: string }>(url, 'post', {
    onSuccess: () => {
      setSavedHtml(html);
      notifications.show({
        color: 'green',
        title: 'Saved',
        message: `${title} saved.`,
      });
      queryClient.invalidateQueries({
        queryKey: [url.endsWith('/') ? url : `${url}/`],
      });
      queryClient.invalidateQueries({
        queryKey: [`/protocols/meetings/${meetingId}/`],
      });
      onSaved?.();
    },
    onError: toastApiError,
  });

  const [isRefreshing, setIsRefreshing] = useState(false);
  const refreshFromForm = () =>
    modals.openConfirmModal({
      title: `Refresh the ${title.toLowerCase()}?`,
      children: (
        <Text size="sm">
          The {title.toLowerCase()} will be generated again from the latest
          meeting details
          {isMinutes ? ' and the decisions recorded in the form' : ''}. Your
          edits will be replaced. Nothing is saved until you click Save.
        </Text>
      ),
      labels: { confirm: 'Refresh', cancel: 'Cancel' },
      onConfirm: async () => {
        setIsRefreshing(true);
        try {
          const result = await draftQuery.refetch();
          setHtml(
            result.data?.data?.template_html ?? draft?.template_html ?? '',
          );
        } finally {
          setIsRefreshing(false);
        }
      },
    });

  if (draftQuery.isLoading || html === null) {
    return (
      <Group justify="center" py="xl">
        <Loader size="sm" />
      </Group>
    );
  }

  return (
    <Paper withBorder radius="lg" p="md" data-testid="meeting-document-editor">
      <Stack gap="sm">
        <Group justify="space-between" align="flex-start">
          <Stack gap={2}>
            <Group gap="xs">
              <Text fz="body_s" fw={600}>
                {title}
              </Text>
              {isDirty ? (
                <Badge color="orange" variant="light" tt="none">
                  Unsaved changes
                </Badge>
              ) : savedHtml !== null ? (
                <Badge color="green" variant="light" tt="none">
                  Saved
                  {draft?.saved_at ? ` ${formatDateTime(draft.saved_at)}` : ''}
                </Badge>
              ) : (
                <Badge color="gray" variant="light" tt="none">
                  Not saved yet
                </Badge>
              )}
            </Group>
            <Text fz="caption_l" c="dimmed">
              {description}
            </Text>
          </Stack>
          <Button
            size="xs"
            variant="subtle"
            color="gray"
            leftSection={<IconRefresh size={14} />}
            loading={isRefreshing}
            onClick={refreshFromForm}
            data-testid="refresh-document"
          >
            {isMinutes ? 'Refresh from decisions' : 'Refresh'}
          </Button>
        </Group>
        {outOfDate && !isDirty && (
          <Alert
            color="orange"
            variant="light"
            data-testid="document-out-of-date"
          >
            The details changed after the {title.toLowerCase()} were saved.
            Refresh to update the {title.toLowerCase()}, then save again.
          </Alert>
        )}
        {savedHtml === null && (
          <Alert color="blue" variant="light">
            This draft was generated from the template. Review and edit it, then
            save it to continue.
          </Alert>
        )}
        <FormElements
          type="rich-text"
          label=""
          withToolbar
          minHeight={420}
          maxHeight={700}
          value={html}
          onChange={(value: string) => setHtml(value)}
        />
        <Group justify="flex-end">
          <Button
            leftSection={<IconDeviceFloppy size={16} />}
            loading={saveDraft.isPending}
            disabled={
              !html?.trim() || (!isDirty && savedHtml !== null && !outOfDate)
            }
            onClick={() => saveDraft.mutate({ html: html ?? '' })}
          >
            Save {title.toLowerCase()}
          </Button>
        </Group>
      </Stack>
    </Paper>
  );
}
