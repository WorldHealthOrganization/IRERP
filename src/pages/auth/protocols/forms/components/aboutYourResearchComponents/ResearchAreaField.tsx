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

export default function ResearchAreaField() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation({
    keyPrefix:
      'protocols.steps.aboutYourResearch.researchDomain.inputs.researchArea',
  });
  const {
    form: { about },
  } = useSelector(selectProtocol);

  const [options, { isLoading }] = useDropdownOptions({
    type: DropdownType.RESEARCH_AREA,
  });

  return (
    <>
      <ReduxFormField
        reference="research_area"
        reduxState={about}
        id="about.research_area"
        type="multi-select"
        label={t('label')}
        description={t('description')}
        searchable
        withAsterisk
        clearable
        placeholder={t('placeholder')}
        helperText={t('helperText')}
        loading={isLoading}
        data={options}
        classNames={{
          pill: 'bg-[--mantine-color-blue-1] text-[--mantine-color-blue-10]',
          inputField: 'block',
          pillsList: '!flex-row',
        }}
        {...form.getInputProps('about.research_area')}
      />
    </>
  );
}
