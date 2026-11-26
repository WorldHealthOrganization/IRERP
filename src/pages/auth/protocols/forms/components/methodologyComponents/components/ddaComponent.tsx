import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import { Flex, rem, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;
export default function DdaComponent() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const {
    form: { methodology },
  } = useSelector(selectProtocol);
  form.watch('methodology.dda_not_applicable', ({ value }) => {
    if (value) {
      form.setFieldValue('methodology.dda_approved_file', []);
    }
    if (!value) {
      form.setFieldValue('methodology.dda_reason', '');
    }
  });
  form.watch('methodology.is_clinical_trial', ({ value }) => {
    if (value === 'no') {
      form.setFieldValue('methodology.dda_not_applicable', false);
      form.setFieldValue('methodology.dda_approved_file', []);
      form.setFieldValue('methodology.dda_reason', '');
    }
  });
  const visible = form.getValues()?.methodology?.is_clinical_trial === 'yes';
  return (
    <>
      {form?.getValues()?.methodology?.study_type === 'interventional' && (
        <Stack gap={0} mb={rem(16)}>
          {visible && (
            <>
              <Flex justify="space-between" align={'center'} mx={'md'}>
                <Text fw={600} fz="caption_l">
                  <Translation tkey="protocols.steps.methodology.studyDesign.inputs.ClinicalTrial.fileLabel" />
                </Text>
                <ReduxFormField
                  reference="dda_not_applicable"
                  reduxState={methodology}
                  type="switch"
                  withToolbar
                  id="dda_not_applicable"
                  label="Not applicable"
                  key={form.key('methodology.dda_not_applicable')}
                  {...form.getInputProps('methodology.dda_not_applicable', {
                    type: 'checkbox',
                  })}
                />
              </Flex>
              <Stack gap={0} p={0}>
                {!form.getValues().methodology?.dda_not_applicable && (
                  <ReduxFormField
                    reference="dda_approved_file"
                    reduxState={methodology}
                    type="file"
                    arrformat
                    description={
                      <Translation tkey="protocols.steps.methodology.studyDesign.inputs.ClinicalTrial.fileDesc" />
                    }
                    id="dda_approved_file"
                    DropzoneProps={{
                      accept: {
                        'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                        'application/msword':
                          ___ACCEPTED_WORD_FILE_EXTENSIONS__,
                      },
                      multiple: true,
                    }}
                    classNames={{
                      root: '!py-0 !my-0',
                    }}
                    containerClassName="!py-0 !my-0"
                    {...form.getInputProps('methodology.dda_approved_file')}
                  />
                )}
                {form.getValues().methodology?.dda_not_applicable && (
                  <ReduxFormField
                    reference="dda_reason"
                    reduxState={methodology}
                    type="textarea"
                    withToolbar
                    className="mx-1"
                    id="dda_reason"
                    label="If not applicable, please explain"
                    key={form.key('methodology.dda_reason')}
                    {...form.getInputProps('methodology.dda_reason')}
                  />
                )}
              </Stack>
            </>
          )}
        </Stack>
      )}
    </>
  );
}
