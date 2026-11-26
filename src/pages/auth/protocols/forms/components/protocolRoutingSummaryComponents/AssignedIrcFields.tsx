import { IResponse } from '@/interface/api.interface';
import {
  IProtocolIRC,
  ProtocolFormParams,
} from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import { Alert, rem, Stack, Text } from '@mantine/core';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconExclamationCircleFilled } from '@tabler/icons-react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { formatIrcName } from '@utils/irc.utils';

const { useProtocolFormContext } = protocolForm;

export default function AssignedIrcFields() {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolFormParams>();
  const form = useProtocolFormContext();
  const {
    form: { routing },
  } = useSelector(selectProtocol);

  const protocolIRCData = useFetch<'get', IResponse<IProtocolIRC>>(
    `/protocols/routing/?protocol=${id}`,
    'get',
    {
      enabled: !!id,
    },
  );
  const assignedIrcOptions = protocolIRCData?.data?.data?.ircs?.map((irc) => ({
    value: String(irc?.id) || '',
    label: formatIrcName(irc?.name, irc?.district),
  }));

  return (
    <>
      <Stack gap={0} mb={rem(16)}>
        <ReduxFormField
          reduxState={routing}
          reference="assigned_irc"
          id="assigned_irc"
          type="select"
          allowDeselect={false}
          label={
            <Translation tkey="protocols.steps.protocolRoutingSummary.inputs.assignedIrc.label" />
          }
          placeholder={t(
            'protocols.steps.protocolRoutingSummary.inputs.assignedIrc.placeholder',
          )}
          data={assignedIrcOptions}
          helperText={
            <Translation tkey="protocols.steps.protocolRoutingSummary.inputs.assignedIrc.helperText" />
          }
          {...form.getInputProps('routing.assigned_irc')}
        />
      </Stack>

      <Alert
        variant="outline"
        radius="xl"
        color="gray.2"
        icon={<IconExclamationCircleFilled size={24} color="blue" />}
        classNames={{
          root: 'border-[1px_solid_var(--mantine-color-gray-2)] shadow-sm',
        }}
      >
        <Text fz="body_s" fw={500}>
          <Translation tkey="protocols.steps.protocolRoutingSummary.alertText.title" />
        </Text>

        <Text fz="caption_l" c="dimmed" mt={4}>
          {protocolIRCData?.data?.data?.reason || ' - '}
        </Text>
      </Alert>
    </>
  );
}
