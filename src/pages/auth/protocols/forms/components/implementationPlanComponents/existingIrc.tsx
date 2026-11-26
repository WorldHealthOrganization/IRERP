import { IListReponse } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import useFetch from '@hooks/useFetch';
import { Alert, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { IconInfoCircle } from '@tabler/icons-react';
import { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import protocolFormContext from '../../../contexts/protocolFormContext';
import { formatIrcName } from '@utils/irc.utils';

const { useProtocolFormContext } = protocolFormContext;
export default function ExistingIrcs({ index }: { index: number }) {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const {
    form: { implementation_plan },
  } = useSelector(selectProtocol);

  const institutionId =
    form?.getValues().implementation_plan?.site_institutions?.[index]
      ?.institution;

  const isValidId =
    typeof institutionId === 'number' ||
    (typeof institutionId === 'string' && !isNaN(Number(institutionId)));

  const _enabled =
    institutionId !== 'null' &&
    institutionId !== '' &&
    institutionId !== 'undefined' &&
    isValidId;

  const institutionIRCsQueryData = useFetch<'get', IListReponse<IRC>>(
    `/irc/?institution=${institutionId}&is_draft=false&status=active`,
    'get',
    {
      enabled: _enabled,
    },
  );

  const institutionIRCs: IRC[] =
    institutionIRCsQueryData?.data?.data?.results ?? [];

  const selectOptions = useMemo(
    () =>
      institutionIRCs?.map((irc) => ({
        value: String(irc?.id) || '',
        label: formatIrcName(irc?.name, irc?.district),
      })),
    [
      institutionIRCsQueryData?.data?.data?.results,
      institutionIRCsQueryData.isLoading,
    ],
  );

  const ircCount = institutionIRCs?.length ?? 0;

  useEffect(() => {
    if (!institutionIRCsQueryData.isLoading && ircCount === 1) {
      form.setFieldValue(
        `implementation_plan.site_institutions.${index}.irc`,
        String(institutionIRCs[0]?.id),
      );
    }
  }, [ircCount, institutionIRCsQueryData.isLoading]);

  if (ircCount === 0) {
    return (
      <Alert
        variant="light"
        color="blue"
        icon={<IconInfoCircle size={18} stroke={1.5} />}
      >
        <Text>There is no existing registered IRCs for this institute.</Text>
      </Alert>
    );
  }

  return (
    <Stack py={'md'}>
      <ReduxFormField
        reference="irc"
        reduxState={implementation_plan}
        id={`implementation_plan.site_institutions.${index}.irc`}
        type="select"
        label="Existing IRCs of the Institution"
        data={selectOptions}
        placeholder="Select an IRC..."
        {...form.getInputProps(
          `implementation_plan.site_institutions.${index}.irc`,
        )}
        containerClassName="!p-2 !m-0"
      />
    </Stack>
  );
}
