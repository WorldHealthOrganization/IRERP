import { type IListReponse } from '@/interface/api.interface';
import { type TCommittee } from '@/validations/committee.validation';
import { type IrcDetailsType } from '@/validations/irc.validation';
import { type PropsWithForm } from '@hocs/withForm/withForm.types';
import useFetch from '@hooks/useFetch';
import { rem, Stack, Text } from '@mantine/core';
import IrcFormElements from '../components/IrcFormElements';

const IrcCommiteeType = ({ form }: PropsWithForm<IrcDetailsType>) => {
  const committeeData = useFetch<'get', IListReponse<TCommittee>>(
    '/committee/',
    'get',
  );

  const committeeOptions =
    committeeData.data?.data?.results?.map((committee) => ({
      label: committee.name ?? '',
      value: String(committee.id),
    })) || [];

  return (
    <Stack gap={rem(0)} mb={rem(26)}>
      <Text fz="body_m" fw={500} mb={rem(8)}>
        Type of Committee
      </Text>

      <IrcFormElements
        elementProps={{
          id: 'committee',
          label: 'Select the type of committee',
          type: 'select',
          data: committeeOptions,
          placeholder: 'e.g., Independent Ethics Review, Institutional Review',
          allowDeselect: false,
          required: true,

          ...form.getInputProps('committee'),
        }}
      />

      {/* <HelperText
              helperText={`Specify the type of ${settings?.erc_name} being proposed based on its function and scope.`}
            /> */}
    </Stack>
  );
};

export default IrcCommiteeType;
