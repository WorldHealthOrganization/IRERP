import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { Collapse, Flex, InputLabel, Stack } from '@mantine/core';
import valueExtractor from '@utils/valueExtractor';
import { useSelector } from 'react-redux';
import protocolFormContext from '../../../contexts/protocolFormContext';

interface NoOfBedsProps {
  formPrefix: string;
}

const { useProtocolFormContext } = protocolFormContext;

export default function NoOfBeds({ formPrefix }: NoOfBedsProps) {
  const form = useProtocolFormContext();
  const {
    form: { implementation_plan },
  } = useSelector(selectProtocol);
  const { t } = useTranslation();
  const notApplicable = valueExtractor(
    form.getValues(),
    `${formPrefix}.no_bed_not_applicable`,
  );
  form.watch(
    `${formPrefix}.no_bed_not_applicable`,
    ({ value }: { value: boolean }) => {
      if (!value) {
        form.setFieldValue(`${formPrefix}.no_bed`, undefined);
      }
    },
  );
  return (
    <Stack gap={0}>
      <Flex justify="space-between" w="100%">
        <InputLabel>
          <Translation tkey="protocols.steps.implementationPlan.researchSites.inputs.institution.numberOfBed.label" />
        </InputLabel>
        <ReduxFormField
          reference="no_bed_not_applicable"
          reduxState={implementation_plan}
          id={`${formPrefix}.no_bed_not_applicable`}
          label="Not applicable"
          type="switch"
          {...form.getInputProps(`${formPrefix}.no_bed_not_applicable`, {
            type: 'checkbox',
          })}
        />
      </Flex>
      <Collapse in={!notApplicable}>
        {notApplicable ? null : (
          <ReduxFormField
            reference="no_bed"
            reduxState={implementation_plan}
            id={`${formPrefix}.no_bed`}
            type="number"
            placeholder={t(
              'protocols.steps.implementationPlan.researchSites.inputs.institution.numberOfBed.placeholder',
            )}
            {...form.getInputProps(`${formPrefix}.no_bed`)}
            containerClassName="!p-0 !m-0"
            classNames={{
              wrapper: 'p-0 m-0',
              root: 'p-0 m-0',
              label: 'hidden',
            }}
          />
        )}
      </Collapse>
    </Stack>
  );
}
