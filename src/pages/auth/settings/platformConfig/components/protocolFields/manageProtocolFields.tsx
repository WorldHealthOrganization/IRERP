import { PROTOCOl_FIELDS } from '@/constants/protocolFields';
import { IListReponse } from '@/interface/api.interface';
import { DropdownType } from '@/interface/dropdown.interface';
import {
  dropdownSchema,
  TDropdownForm,
} from '@/validations/dropdown.validation';
import { TechExpertise } from '@/validations/expertise.validations';
import FormGenerator, { TFieldSet } from '@components/Form';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Box,
  Button,
  Divider,
  Group,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconX } from '@tabler/icons-react';
import normalizeKebabCase from '@utils/normalizeKebabCase';
import { clearObject } from '@utils/objectUtils';
import spreadOnCondition from '@utils/spreadOnCondition';
import { useEffect, useMemo } from 'react';

interface manageProtocolFieldProps {
  field: (typeof PROTOCOl_FIELDS)[0];
  editMode?: 'create' | 'edit';
  type?: string;
}
const handleCloseModal = () => modals.close('protocol-modal');
const ManageProtocolFields = ({
  form,
  field,
  editMode,
}: PropsWithForm<TDropdownForm, manageProtocolFieldProps>) => {
  const { title, editDesc, subDesc, id } = field;
  const { t } = useTranslation();

  const technicalExpertiseQuery = useFetch<'get', IListReponse<TechExpertise>>(
    '/technical-expertises/?limit=all',
    'get',
  );
  const technicalExpertiseOptions = useMemo(() => {
    return (
      technicalExpertiseQuery.data?.data?.results?.map((item) => ({
        value: String(item.id),
        label: item.name,
      })) || []
    );
  }, [technicalExpertiseQuery.data?.data?.results]);

  useEffect(() => {
    form.setFieldValue('type', id);
  }, []);

  const fields: TFieldSet[] = useMemo(
    () => [
      {
        legend: '',
        fields: [
          {
            id: 'value',
            span: 12,
            type: 'text',
            label: `${t(title)}`,
            placeholder: `Type the ${t(title).toLowerCase()}`,
          },

          ...(spreadOnCondition(id === 'study_type_interventional', [
            <FormElements
              id="secondary_value"
              label="Is this Randomized?"
              type="switch"
              {...form.getInputProps('secondary_value', {
                type: 'checkbox',
              })}
            />,
          ]) as []),

          ...(spreadOnCondition(id === DropdownType.RESEARCH_AREA, [
            <FormElements
              id="technical_expertise"
              label="Technical Expertise (optional)"
              description="Select the technical expertise related to this research area."
              type="multi-select"
              data={technicalExpertiseOptions}
              placeholder="Select technical expertise"
              {...form.getInputProps('technical_expertise')}
            />,
          ]) as []),
        ],
      },
    ],
    [
      form.getValues().secondary_value,
      form.getValues().technical_expertise,
      technicalExpertiseOptions,
      t,
    ],
  );

  const theme = useMantineTheme();
  return (
    <Box>
      <Group justify="space-between" align="flex-start">
        <Stack gap={rem(0)}>
          <Text fz="body_l" fw={500}>
            {editMode === 'edit' ? (
              <Translation tkey="protocolFields.btns.edit" />
            ) : (
              <Translation tkey="protocolFields.btns.add" />
            )}{' '}
            <Translation tkey={title} />
          </Text>
        </Stack>
        <ActionIcon
          variant="outline"
          classNames={{ root: 'border-[var(--mantine-color-gray-4)]' }}
          c="gray.6"
          onClick={handleCloseModal}
          bg="gray.0"
          radius={theme.radius.md}
          style={{
            border: 'none',
          }}
        >
          <IconX size={16} stroke={2} />
        </ActionIcon>
      </Group>
      <Text c="dimmed" fz="body_s">
        <Translation tkey={editDesc} />
      </Text>
      <Text c="dimmed" fz="body_s">
        <Translation tkey={subDesc} />
      </Text>
      <Divider my={rem(16)} />
      <FormGenerator fields={fields} form={form} />
      <Divider mt={rem(8)} mb={rem(16)} />
      <Group justify="flex-end">
        <Button type="submit">
          {editMode === 'create' ? (
            <Translation tkey="protocolFields.addBtn" />
          ) : (
            <Translation tkey="protocolFields.saveBtn" />
          )}
        </Button>
        <Button variant="default" onClick={handleCloseModal}>
          <Translation tkey="protocolFields.cancelBtn" />
        </Button>
      </Group>
    </Box>
  );
};

export const ProtocolFieldFormWrapper = (props: manageProtocolFieldProps) => {
  const editMode = props.editMode === 'edit';

  const EnhancedProtocolFields = withForm<TDropdownForm>({
    url: '/dropdown',
    mode: 'controlled',
    initialValues: {
      value: '',
      technical_expertise: [],
    },
    validationSchema: dropdownSchema,
    submitButton: {
      custom: true,
    },

    transformData: (data) => {
      // The API takes a label instead of the boolean, and null to clear fields
      const transformedData: Record<string, unknown> = {
        ...data,
      };
      if (props.type === 'study_type_interventional') {
        transformedData.secondary_value = data.secondary_value
          ? 'Randomized'
          : 'None-Randomized';
      } else {
        transformedData.secondary_value = null;
      }
      if (props.type !== 'research-area') {
        transformedData.technical_expertise = null;
      }
      return clearObject(transformedData);
    },
    transformEditData(data) {
      return {
        ...data,
        secondary_value: String(data?.secondary_value) === 'Randomized',
      };
    },
    postSubmissionOptions: {
      onSuccess: ({ data }) => {
        queryClient.invalidateQueries({
          queryKey: [`/dropdown/`],
        });
        notifications.show({
          color: 'green',
          title: 'Success!',
          message: editMode
            ? ` ${normalizeKebabCase(data.type as string)} is successfully updated!`
            : ` ${normalizeKebabCase(data.type as string)} is successfully added!`,
        });
        handleCloseModal();
      },
      onError: (data) => {
        notifications.show({
          color: 'red',
          title: 'Error!',
          // @ts-expect-error fix later
          message: data.error?.non_field_errors[0],
        });
      },
    },
    containerProps: { fluid: true, py: 'md' },
    // @ts-expect-error fix later
  })({ Component: ManageProtocolFields });

  return <EnhancedProtocolFields {...props} />;
};
