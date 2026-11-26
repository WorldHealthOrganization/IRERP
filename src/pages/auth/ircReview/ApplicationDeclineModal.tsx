import {
  ircDeclineSchema,
  TIrcDecline,
} from '@/validations/ircDecline.validation';
import FormElements from '@components/Form/Elements';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { myIrcsQueryOption } from '@hooks/useMyIrcs';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Card,
  Group,
  rem,
  Stack,
  Text,
  Textarea,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconX } from '@tabler/icons-react';
import { clearObject } from '@utils/objectUtils';
import { UploadResponse } from '@utils/uploadFile';

function ApplicationDecline({ form }: PropsWithForm<TIrcDecline>) {
  return (
    <Card p={'none'} radius={'md'} bg={'white'}>
      <Stack gap={rem(3)}>
        <Group justify="space-between">
          <Text size="body_m" fw={500}>
            Confirm Decline
          </Text>
          <ActionIcon
            variant="default"
            bg={'gray.1'}
            size={'sm'}
            onClick={() => modals.close('application-decline')}
          >
            <IconX size={16} color="gray" />
          </ActionIcon>
        </Group>
        <Text fw={400} size="caption_l" c={'dimmed'} mb={'sm'}>
          You are about to decline this submission. Optionally, you may provide
          a note explaining the reason for the decline. This process is not
          reversible.
        </Text>

        <Text fw={500} size="caption_l">
          Add a reason for declining
        </Text>

        <Textarea
          id="remarks"
          rows={3}
          placeholder="Justify decision..."
          mb="md"
          autosize={false}
          styles={{
            input: {
              height: '120px',
              overflow: 'auto',
            },
          }}
          {...form.getInputProps('remarks')}
          resize="vertical"
        />
        <FormElements
          id="media"
          type="file"
          uploadPlaceholder="IMAGE, PDF, DOCX."
          DropzoneProps={{
            multiple: true,
            accept: {
              'image/*': [...___ACCEPTED_IMAGE_EXTENSIONS__],
              'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
              'application/msword': ___ACCEPTED_WORD_FILE_EXTENSIONS__,
            },
          }}
          mb={rem(26)}
          buttonContent={'Upload Photo/Docs'}
          {...form.getInputProps('media')}
        />
        <Stack gap={rem(6)}>
          <Button size="sm" fw={500} type="submit">
            Decline Submission
          </Button>
          <Button
            size="sm"
            fw={500}
            variant="default"
            onClick={() => modals.close('application-decline')}
          >
            Cancel
          </Button>
        </Stack>
      </Stack>
    </Card>
  );
}

const ApplicationDeclineModal = withForm<TIrcDecline>({
  url: `/irc/reject/`,
  mode: 'controlled',
  initialValues: {
    media: { title: '', id: '', file: '' },
    remarks: '',
  },
  validationSchema: ircDeclineSchema,
  submitButton: {
    custom: true,
  },

  transformData(data, { params }) {
    const physicalVisitData = {
      ...data,
      irc: params.id,
      media: Array.isArray(data.media)
        ? (data.media as UploadResponse[]).map((item) => item.id)
        : data.media?.id
          ? [data.media.id]
          : [],
    };
    return clearObject(physicalVisitData);
  },
  postSubmissionOptions: {
    onSuccess: (params) => {
      queryClient.refetchQueries({
        type: 'all',
      });
      queryClient.invalidateQueries({
        queryKey: [`/irc/${params?.data?.irc}/`],
        refetchType: 'all',
      });
      queryClient.refetchQueries({
        queryKey: myIrcsQueryOption().queryKey,
      });
      modals.close('application-decline');
    },
  },
})({ Component: ApplicationDecline });

export default ApplicationDeclineModal;
