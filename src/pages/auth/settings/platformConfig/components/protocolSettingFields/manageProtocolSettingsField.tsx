import { PROTOCOl_SETTINGS_FIELD } from '@/constants/protocolSettingsField';
import {
  protocolSettingFieldSchema,
  TProtocolSettingForm,
} from '@/validations/protocolSettingFields/protocolSettingField.validation';
import FormGenerator, { TFieldSet } from '@components/Form';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Box,
  Button,
  Divider,
  Grid,
  Group,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconX } from '@tabler/icons-react';
import spreadOnCondition from '@utils/spreadOnCondition';
import { useMemo } from 'react';

interface manageProtocolSettingProps {
  url: string;
  editMode?: 'create' | 'edit';
  field: (typeof PROTOCOl_SETTINGS_FIELD)[0];
  // Passed through to withForm, which loads the record when editing
  id?: string;
  mode?: 'create' | 'edit';
  title?: string;
}

const handleCloseModal = () => modals.close('protocol-setting-modal');
const ManageProtocolSettingFields = ({
  form,
  editMode,
  field,
}: PropsWithForm<TProtocolSettingForm, manageProtocolSettingProps>) => {
  const { title, desc, subDesc, showRequired } = field;
  const { t } = useTranslation();

  const fields: TFieldSet[] = useMemo(
    () => [
      {
        legend: '',
        fields: [
          {
            id: 'label',
            span: 12,
            type: 'text',
            label: `${t(title)}`,
            placeholder: `Type the ${t(title).toLowerCase()}`,
          },

          {
            id: 'display_order',
            span: 12,
            type: 'number',
            label: `Display order`,
            placeholder: 'Type the display order',
            maxLength: 4,
          },
          ...(spreadOnCondition(!!showRequired, [
            <Grid>
              <Grid.Col span={6}>
                <FormElements
                  id="required"
                  label="Required"
                  type="switch"
                  {...form.getInputProps('required', {
                    type: 'checkbox',
                  })}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <FormElements
                  id="allow_multiple"
                  label="Allow Multiple File Uploads"
                  type="switch"
                  {...form.getInputProps('allow_multiple', {
                    type: 'checkbox',
                  })}
                />
              </Grid.Col>
            </Grid>,
          ]) as []),
          ...(spreadOnCondition(!showRequired, [
            {
              id: 'sub_label',
              span: 12,
              type: 'textarea',
              label: 'Description',
              placeholder: 'Type the description',
            },
            {
              id: 'placeholder',
              span: 12,
              type: 'text',
              label: 'Placeholder',
              placeholder: 'Type the placeholder',
            },
          ]) as []),
        ],
      },
    ],
    [form.getValues().required, form.getValues().allow_multiple, t],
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
        <Translation tkey={desc} />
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

const ProtocolSettingFieldFormWrapper = (props: manageProtocolSettingProps) => {
  const editMode = props.editMode === 'edit';
  const EnhancedProtocolSettingFields = withForm<
    TProtocolSettingForm,
    manageProtocolSettingProps
  >({
    url: props?.url ?? '',
    mode: 'controlled',
    initialValues: {
      label: '',
      display_order: '',
      required: false,
      allow_multiple: false,
      sub_label: undefined,
      placeholder: undefined,
    },

    validationSchema: protocolSettingFieldSchema,
    submitButton: {
      custom: true,
    },

    transformData(data) {
      const values = {
        ...data,
        display_order: Number(data.display_order),
      };
      return values;
    },
    postSubmissionOptions: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: [props.url],
        });
        notifications.show({
          color: 'green',
          title: 'Success!',
          message: editMode ? (
            <Translation tkey="protocolSettingFields.editSuccess" />
          ) : (
            <Translation tkey="protocolFields.addSuccess" />
          ),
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
  })({ Component: ManageProtocolSettingFields });

  return <EnhancedProtocolSettingFields {...props} />;
};

export default ProtocolSettingFieldFormWrapper;
