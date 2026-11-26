import { FieldsMap } from '@/interface/fields.interface';
import { IProtocolForm } from '@/interface/protocol.interface';
import Translation from '@components/Translation';
import { ActionIcon, Button, Fieldset, Paper, rem, Stack } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { IconPlus, IconX } from '@tabler/icons-react';
import ExistingIrcs from './existingIrc';
import ProtocolInstitutionFields from './institutionFields';
import {
  addInstitutionalField,
  removeInstitutionalField,
} from './utils/institutionAddRemove.utils';

interface MultisiteInstitutionProps {
  form: UseFormReturnType<IProtocolForm>;
  reduxState: FieldsMap;
}

export default function MultisiteInstitution({
  form,
  reduxState,
}: MultisiteInstitutionProps) {
  const handleAdd = () => addInstitutionalField(form);
  const handleRemove = (index: number) => removeInstitutionalField(form, index);

  return (
    <Stack gap={rem(16)}>
      <Fieldset m={0}>
        <Stack gap={rem(16)}>
          {form
            .getValues()
            .implementation_plan.site_institutions?.map((_, index: number) => {
              return (
                <Paper
                  key={index}
                  pos="relative"
                  radius={rem(8)}
                  bg="gray.1"
                  p={rem(24)}
                >
                  {form.getValues()?.implementation_plan?.site_institutions
                    ?.length > 1 && (
                    <ActionIcon
                      variant="subtle"
                      bg="gray.2"
                      color="gray.10"
                      pos="absolute"
                      right={rem(12)}
                      top={rem(20)}
                      onClick={() => handleRemove(index)}
                    >
                      <IconX stroke={2} size={16} />
                    </ActionIcon>
                  )}
                  <ProtocolInstitutionFields
                    formPrefix={`implementation_plan.site_institutions.${index}`}
                    form={form}
                    reduxState={reduxState}
                  />
                  <ExistingIrcs index={index} />
                </Paper>
              );
            })}
        </Stack>
      </Fieldset>

      {form.getValues()?.implementation_plan?.is_multisite === 'yes' && (
        <Button
          w="fit-content"
          variant="outline"
          fz="caption_l"
          leftSection={<IconPlus size={16} />}
          onClick={handleAdd}
        >
          <Translation tkey="protocols.steps.implementationPlan.researchSites.btnText" />
        </Button>
      )}
    </Stack>
  );
}
