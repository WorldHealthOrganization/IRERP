import { IRC } from '@/interface/irc.interface';
import { TFollowUps } from '@/validations/followup.validation';
import downloadAuthFile from '@libs/downloadAuthFile';
import {
  Button,
  Card,
  Divider,
  Group,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { IconNotes } from '@tabler/icons-react';
import { useRolePermission } from '@utils/rolePermissions';
import { UploadResponse } from '@utils/uploadFile';
import dayjs from 'dayjs';
import React from 'react';
import { useParams } from 'react-router-dom';
import { getFollowUpFieldsColor } from '../../utils/followUp.utils';
import useFollowUpHook from '../../utils/useFollowUpHook';
import DocumentFollowupAction from './documentFollowupAction';

export default function CommitmentLetter({
  commitmentLetter,
  ircDetails,
}: {
  commitmentLetter: UploadResponse[];
  ircDetails: IRC;
}) {
  const theme = useMantineTheme();
  const { id } = useParams();
  const { isSuperAdmin } = useRolePermission({ ircId: id });
  const { canMarkFollowUp, canUpdateFollowUp, followUpWithField } =
    useFollowUpHook({
      ircId: id,
      isRenewal: ircDetails?.under_renewal,
      options: { enabled: !!ircDetails },
    });

  const data = followUpWithField('commitment_letter');
  const colors = getFollowUpFieldsColor(data, isSuperAdmin, {
    theme,
  });

  return (
    <>
      <Card
        p={rem(24)}
        radius={rem(16)}
        shadow="sm"
        withBorder
        bg={colors?.bg || 'transparent'}
        style={{
          borderWidth: 1,
          borderColor: colors?.border || theme.colors.gray[4],
        }}
      >
        <Stack align="left" gap={rem(16)}>
          <Group justify="space-between">
            <Group gap={rem(8)}>
              <IconNotes size={22} color="gray" />
              <Text size="body_l" fw={600}>
                Commitment Letter
              </Text>
            </Group>

            <DocumentFollowupAction
              data={followUpWithField('commitment_letter') as TFollowUps}
              canMarkFollowUp={canMarkFollowUp('commitment_letter')}
              canUpdateFollowUp={canUpdateFollowUp('commitment_letter')}
              ircDetails={ircDetails}
              currentValue={commitmentLetter}
              fieldName={'commitment_letter'}
              fieldTitle={'Commitment Letter'}
              fieldGroup={'supporting-documents'}
            />
          </Group>
          <Button
            style={{
              shadow: 'sm',
              border: '1px solid #B4C7F8',
            }}
            fs={'caption_l'}
            fw={500}
            size="sm"
            variant="default"
            leftSection={<IconNotes size={16} color="blue" />}
            w="fit-content"
            onClick={() =>
              downloadAuthFile(commitmentLetter[0]?.file as string)
            }
          >
            Commitment Letter
          </Button>
          {commitmentLetter?.length > 1 && (
            <Stack gap={rem(4)} w={'full'}>
              {commitmentLetter.map((item, i) => (
                <React.Fragment key={i}>
                  <Group justify="space-between" wrap="nowrap" mb={rem(6)}>
                    <Text size="caption_l" fw={400} c="dimmed">
                      {item?.title}
                    </Text>
                    <Text size="caption_m" fw={500} c="gray.5">
                      {dayjs(item?.created_at).format('MMM D, YYYY')}
                    </Text>
                  </Group>
                  <Divider variant="dashed" my={0} />
                </React.Fragment>
              ))}
            </Stack>
          )}
        </Stack>
      </Card>
    </>
  );
}
