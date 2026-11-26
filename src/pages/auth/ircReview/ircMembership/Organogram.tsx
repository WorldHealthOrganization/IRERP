import { IRC } from '@/interface/irc.interface';
import { TFollowUps } from '@/validations/followup.validation';
import useIrc from '@hooks/useIrc';
import downloadAuthFile from '@libs/downloadAuthFile';
import {
  Button,
  Card,
  Group,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { IconNotes } from '@tabler/icons-react';
import { useRolePermission } from '@utils/rolePermissions';
import { useParams } from 'react-router-dom';
import DocumentFollowupAction from '../supportingDocuments/components/documentFollowupAction';
import { getFollowUpFieldsColor } from '../utils/followUp.utils';
import useFollowUpHook from '../utils/useFollowUpHook';

const Organogram = () => {
  const theme = useMantineTheme();
  const { id } = useParams();
  const ircInfo = useIrc({ ircId: id as ID, options: { enabled: !!id } });
  const { isSuperAdmin } = useRolePermission({ ircId: id });

  const { canMarkFollowUp, canUpdateFollowUp, followUpWithField } =
    useFollowUpHook({
      ircId: id,
      isRenewal: ircInfo?.data?.data?.under_renewal,
      options: { enabled: !!ircInfo?.data?.data },
    });
  const data = followUpWithField('institute_organogram');
  const colors = getFollowUpFieldsColor(data, isSuperAdmin, {
    theme,
  });

  return (
    <>
      <Card
        mt={rem(16)}
        p={rem(24)}
        radius={rem(16)}
        shadow="sm"
        withBorder
        bg={colors.bg || 'transparent'}
        style={{
          borderWidth: 1,
          borderColor: colors.border || theme.colors.gray[2],
        }}
      >
        <Group justify="space-between" align="flex-start">
          <Stack gap={rem(22)}>
            <Group gap={rem(8)}>
              <IconNotes size={22} color="gray" />
              <Text size="body_l" fw={600}>
                Organogram
              </Text>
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
                downloadAuthFile(
                  ircInfo?.data?.data?.institute_organogram[0]?.file as string,
                )
              }
            >
              Organogram File
            </Button>
          </Stack>
          <DocumentFollowupAction
            data={followUpWithField('institute_organogram') as TFollowUps}
            canMarkFollowUp={canMarkFollowUp('institute_organogram')}
            canUpdateFollowUp={canUpdateFollowUp('institute_organogram')}
            ircDetails={ircInfo?.data?.data as IRC}
            currentValue={[ircInfo?.data?.data?.institute_organogram]}
            fieldName={'institute_organogram'}
            fieldTitle={'Organogram'}
            fieldGroup={'irc-membership'}
          />
        </Group>
      </Card>
    </>
  );
};

export default Organogram;
