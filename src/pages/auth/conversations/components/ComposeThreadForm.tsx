import { IRecipientOption } from '@/interface/conversation.interface';
import { Checkbox, MultiSelect, Stack, Text, TextInput } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { toastApiError } from '@utils/api.utils';
import { useState } from 'react';
import { useStartThread } from '../hooks/useConversations';
import MessageComposer from './MessageComposer';
import { recipientSelectData } from './recipientSelectData';

interface ComposeThreadFormProps {
  protocolId: ID;
  recipientOptions: IRecipientOption[];
  defaultRecipients: string[];
  /** Researcher side: the message goes to the Secretariat (optionally with the team) */
  isResearchTeam: boolean;
  onCreated?: (id: ID) => void;
}

/** Start a conversation: To, Subject and message. It is also emailed to the recipients. */
export default function ComposeThreadForm({
  protocolId,
  recipientOptions,
  defaultRecipients,
  isResearchTeam,
  onCreated,
}: ComposeThreadFormProps) {
  const [subject, setSubject] = useState('');
  const [recipients, setRecipients] = useState<string[]>(defaultRecipients);
  const [subjectError, setSubjectError] = useState<string | null>(null);
  const [recipientError, setRecipientError] = useState<string | null>(null);
  // Close the list after each pick, so no extra click is needed
  const [dropdownOpened, setDropdownOpened] = useState(false);
  const start = useStartThread();
  // The Secretariat picks recipients; researchers and reviewers write to the Secretariat
  const picksRecipients =
    !isResearchTeam &&
    recipientOptions.some((option) => option.group !== 'research_team');

  return (
    <Stack gap="md" data-testid="compose-thread-form">
      {picksRecipients ? (
        <MultiSelect
          label="To"
          withAsterisk
          placeholder={recipients.length ? 'Add more…' : 'Add recipients…'}
          data={recipientSelectData(recipientOptions)}
          value={recipients}
          error={recipientError}
          dropdownOpened={dropdownOpened}
          onDropdownOpen={() => setDropdownOpened(true)}
          onDropdownClose={() => setDropdownOpened(false)}
          onOptionSubmit={() => setDropdownOpened(false)}
          onChange={(value) => {
            setRecipients(value);
            setRecipientError(null);
          }}
          searchable
          clearable
          data-testid="thread-recipients"
        />
      ) : (
        <Stack gap={6}>
          <Text fz="caption_l" c="dimmed">
            Your message goes to the IRC Secretariat.
          </Text>
          {isResearchTeam && (
            <Checkbox
              size="xs"
              label="Share with the whole research team"
              checked={recipients.includes('research_team')}
              onChange={(event) =>
                setRecipients(
                  event.currentTarget.checked ? ['research_team'] : [],
                )
              }
              data-testid="thread-share-team"
            />
          )}
        </Stack>
      )}
      <TextInput
        label="Subject"
        withAsterisk
        placeholder="What is this about?"
        maxLength={255}
        value={subject}
        error={subjectError}
        onChange={(event) => {
          setSubject(event.currentTarget.value);
          setSubjectError(null);
        }}
        data-testid="thread-subject"
      />
      <Stack gap={4}>
        <Text fz="sm" fw={500}>
          Message{' '}
          <Text span c="red">
            *
          </Text>
        </Text>
        <MessageComposer
          loading={start.isPending}
          onSend={(value) => {
            if (picksRecipients && !recipients.length) {
              setRecipientError('Choose at least one recipient');
              return;
            }
            if (!subject.trim()) {
              setSubjectError('Subject is required');
              return;
            }
            start.mutate(
              { protocol: protocolId, subject, recipients, ...value },
              {
                onSuccess: (thread) => {
                  notifications.show({
                    color: 'green',
                    message: 'Message sent and emailed to the recipients.',
                  });
                  onCreated?.(thread.id);
                },
                onError: toastApiError,
              },
            );
          }}
        />
      </Stack>
      <Text fz="caption_m" c="dimmed">
        Recipients see your role, not your name. The message is also emailed to
        them, and they can reply to your email address.
      </Text>
    </Stack>
  );
}
