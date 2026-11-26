import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import useTranslation from '@hooks/useTranslation';
import { rem, Stack } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import { useSelector } from 'react-redux';
import HealthConditionsField from './HealthConditionsField';
import ProcedureCodingField from './ProcedureCodingField';
import ResearchAreaField from './ResearchAreaField';
import ResearchDomainField from './ResearchDomainField';

const { useProtocolFormContext } = protocolFormContext;

export default function ResearchDomainSelector() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation({
    keyPrefix: 'protocols.steps.aboutYourResearch.researchDomain.inputs',
  });
  const {
    form: { about },
  } = useSelector(selectProtocol);
  return (
    <Stack mb={rem(16)}>
      <ResearchDomainField />
      <ResearchAreaField />
      <HealthConditionsField />
      <ProcedureCodingField />
      <ReduxFormField
        reference="keywords"
        reduxState={about}
        id="about.keywords"
        type="tag"
        withAsterisk
        label={t('keywords.label')}
        description={t('keywords.desc')}
        placeholder={t('keywords.placeholder')}
        helperText={t('keywords.helperText')}
        classNames={{
          pill: 'bg-[--mantine-color-blue-1] text-[--mantine-color-blue-10]',
          inputField: 'block',
          pillsList: '!flex-row',
        }}
        clearable
        {...form.getInputProps('about.keywords')}
      />
    </Stack>
  );
}
