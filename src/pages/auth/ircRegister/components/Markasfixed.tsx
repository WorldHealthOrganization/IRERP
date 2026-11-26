import {
  removeFixedFollowUpFields,
  setFixedFollowUpFields,
  updateFollowUp,
  updatePendingField,
} from '@/redux/slices/followup.slice';
import { RootState } from '@/redux/store';
import { TField } from '@/validations/followup.validation';
import FormElements from '@components/Form/Elements';
import {
  Button,
  Card,
  Flex,
  Group,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconNotes } from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

export default function MarkasFixedModal(props: {
  followUp?: TField;
  sectionFollowUps?: TField[];
}) {
  const dispatch = useDispatch();
  const followUpField = props?.followUp;
  const followUp = useSelector((state: RootState) =>
    state?.followup?.followUps?.find(
      (followUp) =>
        String(followUp?.id) ===
        String(props?.sectionFollowUps?.[0]?.follow_up),
    ),
  );

  const [ircFeedback, setIrcFeedback] = useState(
    (followUpField &&
      followUpField?.status === 'fixed' &&
      followUpField?.irc_feedback) ||
      (followUp &&
        followUp?.temp_status === 'fixed' &&
        followUp?.irc_feedback) ||
      '',
  );

  const isFixed =
    followUp?.temp_status === 'fixed' || followUpField?.status === 'fixed';

  const handleMarkAsFixed = () => {
    if (!followUpField) {
      props?.sectionFollowUps?.map((field) => {
        const updatedField = {
          id: field?.id,
          status: 'fixed',
        };
        dispatch(updatePendingField(updatedField));
        dispatch(
          setFixedFollowUpFields({
            ...field,
            ...updatedField,
            irc_feedback: ircFeedback,
          }),
        );
      });
      dispatch(
        updateFollowUp({
          id: props?.sectionFollowUps?.[0]?.follow_up,
          irc_feedback: ircFeedback,
          temp_status: 'fixed',
        }),
      );
    } else {
      const updatedField = {
        id: followUpField?.id,
        status: 'fixed',
      };
      dispatch(updatePendingField(updatedField));
      dispatch(
        setFixedFollowUpFields({
          ...followUpField,
          ...updatedField,
          irc_feedback: ircFeedback,
        }),
      );
    }
    modals.close('mark-as-fixed');
  };
  const handleUnmarkAsFixed = () => {
    if (!followUpField) {
      props?.sectionFollowUps?.map((field) => {
        const unmarkedField = {
          id: field?.id,
          irc_feedback: '',
          status: 'pending',
        };
        dispatch(updatePendingField(unmarkedField));
        dispatch(removeFixedFollowUpFields(field?.id));
      });
      dispatch(
        updateFollowUp({
          id: props?.sectionFollowUps?.[0]?.follow_up,
          irc_feedback: '',
          temp_status: undefined,
        }),
      );
    } else {
      const unmarkedField = {
        id: followUpField?.id,
        irc_feedback: '',
        status: 'pending',
      };
      dispatch(updatePendingField(unmarkedField));
      dispatch(removeFixedFollowUpFields(followUpField?.id));
    }
    modals.close('mark-as-fixed');
  };

  const handleChangeFeedback = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setIrcFeedback(e.target.value);
  };

  const handleUpdateFeedback = () => {
    dispatch(
      updatePendingField({
        id: followUpField?.id,
        irc_feedback: ircFeedback,
      }),
    );
  };

  return (
    <Stack>
      <Card bg="gray.0">
        <Group c="orange.10" gap={0}>
          <ThemeIcon variant="transparent" c="orange.10">
            <IconNotes size={16} />
          </ThemeIcon>
          <Text fz="caption_l">
            {followUpField?.field_title ||
              (followUp?.section && normalizeSnakeCase(followUp?.section)) ||
              'Mark this field as fixed'}
          </Text>
        </Group>
        <FormElements
          type="textarea"
          label={
            <Group gap="xs">
              <Text fz="caption_l" fw={500}>
                Additional Notes
              </Text>
              <Text fz="caption_m" c="dimmed" fw={500}>
                (optional)
              </Text>
            </Group>
          }
          value={ircFeedback}
          onChange={handleChangeFeedback}
          onBlur={handleUpdateFeedback}
        />
      </Card>
      <Flex justify={isFixed ? 'space-between' : 'end'}>
        {isFixed && (
          <Button
            c="yellow.8"
            fw={500}
            fz="caption_l"
            variant="light"
            bg="transparent"
            p={0}
            onClick={handleUnmarkAsFixed}
          >
            Unmark
          </Button>
        )}
        <Group>
          <Button
            variant="default"
            size="sm"
            fs={'caption_l'}
            fw={500}
            onClick={() => modals.close('mark-as-fixed')}
          >
            Cancel
          </Button>
          <Button size="md" onClick={handleMarkAsFixed}>
            {isFixed ? 'Update' : 'Mark as fixed'}
          </Button>
        </Group>
      </Flex>
    </Stack>
  );
}
