import { DropdownType, IDropdown } from '@/interface/dropdown.interface';
import { type IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import useDropdownOptions from '@hooks/useDropdownOptions';
import useTranslation from '@hooks/useTranslation';
import { Collapse, Flex, InputLabel, Stack } from '@mantine/core';
import { type UseFormReturnType } from '@mantine/form';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import valueExtractor from '@utils/valueExtractor';
import { DataNode } from 'rc-tree/lib/interface';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolFormContext;

function convertToTreeNode(data: IDropdown[]): DataNode[] {
  return data.map((node) => {
    return {
      key: String(node.id),
      title: node.value,
      children:
        node.children && node.children.length > 0
          ? convertToTreeNode(node.children as IDropdown[])
          : [],
      disableCheckbox: node.children ? !!node.children.length : false,
    };
  });
}

interface CommonTreeSelectProps {
  field: 'health-condition' | 'procedure-coding';
}

export default function CommonTreeSelect({ field }: CommonTreeSelectProps) {
  const { t } = useTranslation({
    keyPrefix: 'protocols.steps.aboutYourResearch.researchDomain.inputs',
  });
  const fieldOptions = (() => {
    switch (field) {
      case 'procedure-coding':
        return {
          type: DropdownType.PROCEDURE_CODING,
          replaceUrl: '/dropdown/procedure-coding/?limit=all',
          fieldKey: 'procedure_coding',
          notApplicableKey: 'procedure_coding_not_applicable',
          label: t('procedureCoding.label'),
          fieldDescription: t('procedureCoding.desc'),
          fieldPlaceholder: t('procedureCoding.placeholder'),
        };
      case 'health-condition':
      default:
        return {
          type: DropdownType.HEALTH_CONDITIONS,
          replaceUrl: '/dropdown/health-conditions/?limit=all',
          fieldKey: 'health_conditions',
          notApplicableKey: 'health_conditions_not_applicable',
          label: t('healthConditionStudy.label'),
          fieldDescription: t('healthConditionStudy.desc'),
          fieldPlaceholder: t('healthConditionStudy.placeholder'),
        };
    }
  })();
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();

  const {
    form: { about },
  } = useSelector(selectProtocol);

  const [_, { data, isLoading }] = useDropdownOptions({
    type: fieldOptions.type,
    replaceUrl: fieldOptions.replaceUrl,
  });

  const options = convertToTreeNode(data?.data?.results || []);

  form.watch(`about.${fieldOptions.notApplicableKey}`, ({ value }) => {
    if (value) {
      form.setFieldValue(`about.${fieldOptions.fieldKey}`, []);
    }
  });

  const notApplicable = useMemo(
    () =>
      valueExtractor(
        form.getValues(),
        `about.${fieldOptions.notApplicableKey}`,
      ),
    [form.getValues().about],
  );

  return (
    <Stack gap={0}>
      <Flex justify="space-between" align="center" w="100%">
        <InputLabel>{fieldOptions.label}</InputLabel>
        <ReduxFormField
          containerClassName="py-0"
          reference={fieldOptions.notApplicableKey}
          reduxState={about}
          id={`about.${fieldOptions.notApplicableKey}`}
          label="Not applicable"
          type="switch"
          {...form.getInputProps(`about.${fieldOptions.notApplicableKey}`, {
            type: 'checkbox',
          })}
          key={form.key(`about.${fieldOptions.notApplicableKey}`)}
        />
      </Flex>
      <Collapse in={!notApplicable}>
        {notApplicable ? null : (
          <ReduxFormField
            reference={fieldOptions.fieldKey}
            reduxState={about}
            id={`about.${fieldOptions.fieldKey}`}
            loading={isLoading}
            type="tree-combobox"
            data={options}
            description={fieldOptions.fieldDescription}
            placeholder={fieldOptions.fieldPlaceholder}
            tagsInputProps={{
              classNames: {
                pill: 'bg-[--mantine-color-blue-1] text-[--mantine-color-blue-10]',
                inputField: 'block',
                pillsList: '!flex-row',
              },
              clearable: true,
            }}
            {...form.getInputProps(`about.${fieldOptions.fieldKey}`)}
          />
        )}
      </Collapse>
    </Stack>
  );
}
