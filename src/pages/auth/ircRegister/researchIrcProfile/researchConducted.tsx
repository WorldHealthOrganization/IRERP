import { IListReponse } from '@/interface/api.interface';
import { updatePendingField } from '@/redux/slices/followup.slice';
import { RootState } from '@/redux/store';
import { ircResearch } from '@/validations/irc.validation';
import { researchTypeSchema } from '@/validations/ircFields.validation';
import { TResearchType } from '@/validations/researchType.validation';
import HelperText from '@components/Form/helperText';
import Translation from '@components/Translation';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useFetch from '@hooks/useFetch';
import {
  Box,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';
import { ChangeEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import FormGeneratorWithIrcEditWrapper from '../components/FormGeneratorWithIrcEditWrapper';
import IrcFormElements from '../components/IrcFormElements';

const ResearchConducted = ({ form }: PropsWithForm<ircResearch>) => {
  const theme = useMantineTheme();
  const { type } = useParams();
  const _dispatch = useDispatch();
  const followUp = useSelector((state: RootState) =>
    state.followup.pendingFields?.find(
      (f) => f.field_name === 'research_types',
    ),
  );

  const researchTypes = useFetch<'get', IListReponse<TResearchType>>(
    '/irc/research-types/',
    'get',
  );
  const handleCheckboxChange = (id: number) => {
    const currentValues = form.values.research_types || [];
    const newValues = currentValues.includes(id)
      ? currentValues.filter((value) => value !== id)
      : [...currentValues, id];

    form.setFieldValue('research_types', newValues);
  };

  return (
    <Stack gap={rem(0)} mb={rem(26)} data-testid="research-conducted">
      <Text fz="body_m" fw={500} mb={rem(8)}>
        <Group align="flex-start" gap="xs">
          <Translation tkey="researchConducted.title" />
        </Group>
      </Text>
      <Box mb={rem(8)}>
        <HelperText helperText="Select all types of research your institution is currently conducting or planning to conduct." />
      </Box>
      <Paper bg="gray.0" p={rem(16)} radius={theme.radius.xl} mb={rem(16)}>
        <FormGeneratorWithIrcEditWrapper
          isSection
          sectionName="research_types"
          isPseudoSection
        >
          <Stack>
            {researchTypes?.data?.data?.results?.map((type) => (
              <IrcFormElements
                section="research_types"
                isPseudoSection
                key={type.id}
                elementProps={{
                  id: 'research_types',
                  label: type.name,
                  type: 'checkbox',
                  value: type.id,
                  description: type.description,
                  checked: form
                    .getValues()
                    .research_types?.includes(Number(type.id))
                    ? true
                    : false,
                  onChange: () => handleCheckboxChange(Number(type.id)),
                  manualControls: {
                    checked: (field) => {
                      return Array.isArray(
                        field?.updated_value?.research_types,
                      ) && field?.updated_value?.research_types?.length > 0
                        ? field?.updated_value?.research_types?.some(
                            (v) => String(type?.id) === String(v?.id),
                          )
                        : Array.isArray(field?.form_value?.research_types) &&
                            field?.form_value?.research_types?.some(
                              (v) => String(type?.id) === String(v?.id),
                            );
                    },
                    onChange: (field, value) => {
                      const researchTypes = Array.isArray(
                        field?.updated_value?.research_types,
                      )
                        ? field?.updated_value?.research_types
                        : Array.isArray(field?.form_value?.research_types)
                          ? field?.form_value?.research_types
                          : [];

                      const updatedField = {
                        ...field,
                        form_value: {
                          research_types: (
                            value as ChangeEvent<HTMLInputElement>
                          )?.target?.checked
                            ? [...researchTypes, type]
                            : researchTypes.filter(
                                (f) => String(f?.id) !== String(type.id),
                              ),
                        },
                        updated_value: {
                          research_types: (
                            value as ChangeEvent<HTMLInputElement>
                          )?.target?.checked
                            ? [...researchTypes, type]
                            : researchTypes.filter(
                                (f) => String(f?.id) !== String(type.id),
                              ),
                        },
                      };
                      _dispatch(updatePendingField(updatedField));
                    },
                  },
                  fixedFollowUpControl: {
                    checked: (field) => {
                      if (!Array.isArray(field?.updated_value?.research_types))
                        return (
                          Array.isArray(field?.form_value?.research_types) &&
                          field?.form_value?.research_types.find(
                            (v) => String(type?.id) === String(v?.id),
                          )
                        );
                      return field?.updated_value?.research_types?.some(
                        (v) => String(type?.id) === String(v?.id),
                      );
                    },
                  },
                }}
                validationSchema={researchTypeSchema()}
              />
            ))}
            {(form?.errors?.research_types || !!followUp?.error) && (
              <Group p={0} m={0}>
                <IconInfoCircle color="red" size={16} />
                <Text size="xs" c={'red'}>
                  {['edit', 'renew'].includes(type as string)
                    ? JSON.parse(followUp?.error as unknown as string)
                        ?.issues?.[0]?.message
                    : form.errors.research_types}
                </Text>
              </Group>
            )}
          </Stack>
        </FormGeneratorWithIrcEditWrapper>
      </Paper>
    </Stack>
  );
};

export default ResearchConducted;
