import { PaymentSettingsForm } from '@/interface/paymentConfiguration.interface';
import { FormValues } from '@hocs/withForm/devTools/FormValues';
import {
  Accordion,
  Button,
  Divider,
  Group,
  ScrollAreaAutosize,
  Stack,
} from '@mantine/core';
import { IconDeviceFloppy } from '@tabler/icons-react';
import Sidebar from '../../Sidebar';

import { usePaymentMutation } from '../hooks/usePaymentMutation';
import usePaymentSettingForm from '../hooks/usePaymentSettingForm';
import { PaymentSettingColumns } from '../paymentSettings/components/paymentSettingsColumns';
import { COLUMNS } from '../paymentSettings/constants/paymentSettingConstant';
import NationalStudentPaymentFields from './components/NationalStudentPaymentFields';
import ForeignResearcherPayment from './components/foreignResearcherPayment';
import ForeignStudentPayment from './components/foreignStudentPayment';
import NationalResearcherPayment from './components/nationalResearcherPayment';

export default function USDPaymentSettings() {
  const form = usePaymentSettingForm();
  const handleDiscard = () => {
    form.reset();
  };
  const paymentMutate = usePaymentMutation();

  function submitPaymentSettings(values: PaymentSettingsForm) {
    paymentMutate.mutate(Object.values(values).flat(), {
      onSuccess: () => {
        form.setInitialValues(values);
        form.reset();
      },
    });
  }

  return (
    <>
      <Sidebar>
        <form onSubmit={form.onSubmit(submitPaymentSettings)}>
          <Stack w="100%">
            <ScrollAreaAutosize
              mx="auto"
              w="100%"
              mah="calc(100vh - 232px)"
              scrollbars="y"
              offsetScrollbars="present"
            >
              <Accordion w="100%">
                <Accordion.Item value="general">
                  <Accordion.Control fz="body_s" fw={500}>
                    National Student - USD
                  </Accordion.Control>
                  <Accordion.Panel>
                    <PaymentSettingColumns columns={COLUMNS} />
                    <Divider my="xs" />
                    <NationalStudentPaymentFields form={form} />
                  </Accordion.Panel>
                </Accordion.Item>
                <Accordion.Item value="national_researcher">
                  <Accordion.Control fz="body_s" fw={500}>
                    National Researcher - USD
                  </Accordion.Control>
                  <Accordion.Panel>
                    <PaymentSettingColumns columns={COLUMNS} />
                    <Divider my="xs" />
                    <NationalResearcherPayment form={form} />
                  </Accordion.Panel>
                </Accordion.Item>

                <Accordion.Item value="foreign_researcher">
                  <Accordion.Control fz="body_s" fw={500}>
                    Foreign Researcher - USD
                  </Accordion.Control>
                  <Accordion.Panel>
                    <PaymentSettingColumns columns={COLUMNS} />
                    <Divider my="xs" />
                    <ForeignResearcherPayment form={form} />
                  </Accordion.Panel>
                </Accordion.Item>

                <Accordion.Item value="foreign_student">
                  <Accordion.Control fz="body_s" fw={500}>
                    Foreign Student - USD
                  </Accordion.Control>
                  <Accordion.Panel>
                    <PaymentSettingColumns columns={COLUMNS} />
                    <Divider my="xs" />
                    <ForeignStudentPayment form={form} />
                  </Accordion.Panel>
                </Accordion.Item>
              </Accordion>
            </ScrollAreaAutosize>
            <Group gap={8}>
              <Button variant="light" c={'black'} onClick={handleDiscard}>
                Cancel
              </Button>

              <Button
                leftSection={<IconDeviceFloppy />}
                type="submit"
                disabled={!form.isDirty()}
                data-testid="submit-button"
              >
                Save
              </Button>
            </Group>
            <FormValues form={form} mode="controlled" formState={{}} />
          </Stack>
        </form>
      </Sidebar>
    </>
  );
}
