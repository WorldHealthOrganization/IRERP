import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import { Center, Group, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconAlertCircleFilled, IconCheck } from '@tabler/icons-react';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import MultisiteInstitution from './multiSiteInstitution';

const { useProtocolFormContext } = protocolForm;

export default function MultisiteFields() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const {
    form: { implementation_plan },
  } = useSelector(selectProtocol);
  const institutionCount =
    form.getValues()?.implementation_plan?.site_institutions?.length ?? 0;
  const isMultisite = form.getValues().implementation_plan.is_multisite;
  const siteInstitutionsError =
    form.errors?.['implementation_plan.site_institutions'];

  useEffect(() => {
    if (institutionCount >= 2 || isMultisite === 'no') {
      form.clearFieldError('implementation_plan.site_institutions');
    }
  }, [institutionCount, isMultisite]);

  return (
    <>
      <ReduxFormField
        reduxState={implementation_plan}
        reference="is_multisite"
        id="is_multisite"
        type="segmented"
        description={
          <Translation tkey="protocols.steps.implementationPlan.researchSites.inputs.researchMultiSite.desc" />
        }
        label={
          <Translation tkey="protocols.steps.implementationPlan.researchSites.inputs.researchMultiSite.label" />
        }
        classNames={{
          root: 'my-3',
        }}
        data={[
          {
            value: 'yes',
            label: (
              <Center style={{ gap: 10 }}>
                Yes
                {form.getValues().implementation_plan.is_multisite ===
                  'yes' && <IconCheck />}
              </Center>
            ),
          },
          {
            value: 'no',
            label: (
              <Center style={{ gap: 10 }}>
                No
                {form.getValues().implementation_plan.is_multisite === 'no' && (
                  <IconCheck />
                )}
              </Center>
            ),
          },
        ]}
        {...form.getInputProps('implementation_plan.is_multisite')}
      />
      {siteInstitutionsError && (
        <Group gap={6} align="flex-start">
          <IconAlertCircleFilled
            size={16}
            color="var(--mantine-color-red-6)"
            style={{ flexShrink: 0, marginTop: 2 }}
          />
          <Text size="sm" c="red.7" fw={500}>
            {siteInstitutionsError}
          </Text>
        </Group>
      )}
      <MultisiteInstitution form={form} reduxState={implementation_plan} />
    </>
  );
}
