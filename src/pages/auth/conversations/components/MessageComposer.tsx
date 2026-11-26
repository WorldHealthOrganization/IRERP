import FormElements from '@components/Form/Elements';
import {
  ActionIcon,
  Box,
  Button,
  Card,
  FileButton,
  Group,
  Text,
} from '@mantine/core';
import { IconPaperclip, IconSend, IconX } from '@tabler/icons-react';
import upload, { UploadResponse } from '@utils/uploadFile';
import { useState } from 'react';

const MAX_FILES = 5;

// The shared rich-text editor sits borderless inside the message box
const EDITOR_IN_BOX =
  '[&_.mantine-RichTextEditor-root]:!border-0 [&_.mantine-RichTextEditor-root]:!bg-transparent [&_.mantine-RichTextEditor-root]:!mt-0 [&_.mantine-RichTextEditor-content]:!bg-transparent [&_.ProseMirror]:!min-h-[6rem]';

export interface IComposerValue {
  body: string;
  attachments: ID[];
}

interface MessageComposerProps {
  onSend: (value: IComposerValue, reset: () => void) => void;
  loading?: boolean;
  placeholder?: string;
  submitLabel?: string;
  /** Editor height (the box grows up to maxHeight) */
  minHeight?: string;
}

/** One message box: rich text, attachments and Send in a bar at the bottom. */
export default function MessageComposer({
  onSend,
  loading,
  placeholder = 'Write your message…',
  submitLabel = 'Send Message',
  minHeight = '7rem',
}: MessageComposerProps) {
  const [body, setBody] = useState('');
  const [files, setFiles] = useState<UploadResponse[]>([]);
  const [uploading, setUploading] = useState(false);
  // Remount the editor to clear it after sending
  const [editorKey, setEditorKey] = useState(0);

  const isEmpty = !body.replace(/<[^>]*>/g, '').trim() && !files.length;

  const reset = () => {
    setBody('');
    setFiles([]);
    setEditorKey((key) => key + 1);
  };

  const handleFiles = (picked: File[]) => {
    if (!picked?.length) return;
    upload(picked.slice(0, MAX_FILES - files.length), {
      multiple: true,
      setLoading: setUploading,
      onChange: (response) => {
        if (Array.isArray(response)) {
          setFiles((current) => [
            ...current,
            ...(response as UploadResponse[]).filter(
              (file) => !current.some((existing) => existing.id === file.id),
            ),
          ]);
        }
      },
    });
  };

  return (
    <Card withBorder radius="md" p={0} data-testid="message-composer">
      <Box className={EDITOR_IN_BOX}>
        <FormElements
          key={editorKey}
          id="message-body"
          type="rich-text"
          label=""
          minHeight={minHeight}
          maxHeight="16rem"
          placeholder={placeholder}
          value={body}
          onChange={(value: string) => setBody(value)}
        />
      </Box>
      {!!files.length && (
        <Group gap={6} px="sm" pb="xs">
          {files.map((file) => (
            <Group
              key={file.id}
              gap={4}
              px={8}
              py={2}
              style={{
                borderRadius: 'var(--mantine-radius-md)',
                border: '1px solid var(--mantine-color-gray-3)',
              }}
            >
              <IconPaperclip size={12} />
              <Text fz="caption_m" maw={180} truncate>
                {file.title}
              </Text>
              <ActionIcon
                size="xs"
                variant="subtle"
                color="gray"
                aria-label={`Remove ${file.title}`}
                onClick={() =>
                  setFiles((current) =>
                    current.filter((item) => item.id !== file.id),
                  )
                }
              >
                <IconX size={12} />
              </ActionIcon>
            </Group>
          ))}
        </Group>
      )}
      <Group
        justify="space-between"
        px="sm"
        py={8}
        style={{ borderTop: '1px solid var(--mantine-color-gray-3)' }}
      >
        <FileButton onChange={handleFiles} multiple>
          {(props) => (
            <Button
              {...props}
              size="xs"
              radius="md"
              variant="default"
              leftSection={<IconPaperclip size={16} />}
              loading={uploading}
              disabled={files.length >= MAX_FILES}
            >
              Attach documents
            </Button>
          )}
        </FileButton>
        <Button
          size="xs"
          radius="md"
          leftSection={<IconSend size={14} />}
          disabled={isEmpty || uploading}
          loading={loading}
          onClick={() =>
            onSend({ body, attachments: files.map((file) => file.id) }, reset)
          }
        >
          {submitLabel}
        </Button>
      </Group>
    </Card>
  );
}
