import { IRC } from '@/interface/irc.interface';
import { IrcDetailsType } from '@/validations/irc.validation';
import Translation from '@components/Translation';
import { Paper, rem, Stack, Text, useMantineTheme } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import HodAndContactPersonFields from './hodAndContactPersonFields';

const IrcHeadInstitute = ({
  form,
  irc,
  mode: _,
}: {
  form: UseFormReturnType<IrcDetailsType>;
  mode: string;
  irc: IRC;
}) => {
  const theme = useMantineTheme();

  return (
    <Stack gap={rem(0)} mb={rem(26)} data-testid="head-institute">
      <Text fz="body_m" fw={500} mb={rem(8)}>
        <Translation
          tkey={
            form.getValues().juridiction_scope === 'institution'
              ? 'completeIrcRegister.steps.ircDetails.headInstitute.instituteHeadTitle'
              : 'completeIrcRegister.steps.ircDetails.headInstitute.departmentHeadTitle'
          }
        />
      </Text>
      <Paper bg={'gray.0'} p={rem(16)} radius={theme.radius.xl} mb={rem(26)}>
        <HodAndContactPersonFields
          sectionName="director"
          form={form}
          isHod={true}
          ids={[
            'director.first_name',
            'director.middle_name',
            'director.last_name',
            'director.honorific',
            'director.email',
            'director.phone',
          ]}
        />
      </Paper>

      <Text fz="body_m" fw={500} mb={rem(8)}>
        <Translation tkey="completeIrcRegister.steps.ircDetails.primaryContact.title" />
      </Text>
      <Paper bg={'gray.0'} radius={theme.radius.xl} p={rem(16)}>
        <HodAndContactPersonFields
          sectionName="contact_person"
          isHod={false}
          form={form}
          ids={[
            'contact_person.first_name',
            'contact_person.middle_name',
            'contact_person.last_name',
            'contact_person.honorific',
            'contact_person.email',
            'contact_person.phone',
          ]}
          irc={irc}
        />
      </Paper>
    </Stack>
  );
};

export default IrcHeadInstitute;
