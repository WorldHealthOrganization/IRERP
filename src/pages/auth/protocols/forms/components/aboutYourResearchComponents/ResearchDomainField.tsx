import { DropdownType } from '@/interface/dropdown.interface';
import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import useDropdownOptions from '@hooks/useDropdownOptions';
import useTranslation from '@hooks/useTranslation';
import { UseFormReturnType } from '@mantine/form';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolFormContext;

export default function ResearchDomainField() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation({
    keyPrefix:
      'protocols.steps.aboutYourResearch.researchDomain.inputs.researchDomain',
  });
  const {
    form: { about },
  } = useSelector(selectProtocol);

  const [reasearchDomainOptions, { isLoading }] = useDropdownOptions({
    type: DropdownType.RESEARCH_DOMAIN,
  });

  return (
    <>
      <ReduxFormField
        reference="research_domain"
        reduxState={about}
        id="about.research_domain"
        type="multi-select"
        label={t('label')}
        placeholder={t('placeholder')}
        description={t('description')}
        loading={isLoading}
        data={reasearchDomainOptions}
        helperText={t('helperText')}
        clearable
        classNames={{
          pill: 'bg-[--mantine-color-blue-1] text-[--mantine-color-blue-10]',
          inputField: 'block',
          pillsList: '!flex-row',
        }}
        {...form.getInputProps('about.research_domain')}
      />
    </>
  );
}
