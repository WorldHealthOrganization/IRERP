import { IRC } from '@/interface/irc.interface';
import {
  updateFollowUpError,
  updatePendingField,
} from '@/redux/slices/followup.slice';
import { RootState } from '@/redux/store';
import { ircResearch } from '@/validations/irc.validation';
import {
  followUpResearchDocumentSchema,
  nonStudentResearchProjectSchema,
  studentResearchProjectSchema,
} from '@/validations/ircFields.validation';
import { TFormElements, TFormElementsOf } from '@components/Form/Elements';
import HelperText from '@components/Form/helperText';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { usePlatformSettings } from '@hooks/useAppSettings';
import { Box, rem, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import spreadOnCondition from '@utils/spreadOnCondition';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { ZodError } from 'zod';
import FormGeneratorWithIrcEditWrapper from '../components/FormGeneratorWithIrcEditWrapper';
import IrcFormElements from '../components/IrcFormElements';

const ResearchActivity = ({
  form,
  irc,
  mode: _,
}: {
  form: UseFormReturnType<ircResearch>;
  irc: IRC;
  mode?: PropsWithForm<ircResearch>['mode'];
}) => {
  const { type } = useParams();
  const { settings } = useAppSettings('irc_approval');
  const dynamicIrcName = usePlatformSettings();
  const dispatch = useDispatch();
  const minNumberResearch = form.getValues().minimum_researcher_number;
  const followUps = useSelector((state: RootState) => state.followup);
  const researchActivityFollowUp = followUps?.followUps?.find(
    (f) => f.is_section && f.section === 'research_activity',
  );
  const followUp = followUps.pendingFields?.find(
    (f) => f.field_name === 'is_teaching_facility',
  );
  const studentResearchProjectFieldFollowUp = followUps.pendingFields?.find(
    (f) => f.field_name === 'student_research_project',
  );
  const isTeachingFacility: boolean = ['edit', 'renew'].includes(type as string)
    ? followUp?.updated_value?.is_teaching_facility
      ? !!followUp?.updated_value?.is_teaching_facility
      : !!followUp?.form_value?.is_teaching_facility
    : !!form.getValues().is_teaching_facility;

  const zodValidationInstance = new ZodError([
    {
      code: 'custom',
      path: ['student_research_project'],
      message: `Student Research Project is Required`,
    },
  ]);

  return (
    <Stack gap={rem(0)} mb={rem(26)} data-testid="research-activity">
      <Text fz="body_m" fw={500} mb={rem(8)}>
        Research Activities
      </Text>
      <Stack gap={rem(16)}>
        <FormGeneratorWithIrcEditWrapper
          isSection
          sectionName="research_activity"
        >
          <Stack>
            <IrcFormElements
              section="research_activity"
              elementProps={{
                id: 'is_teaching_facility',
                label: `The ${irc?.juridiction_scope} is a teaching facility`,
                type: 'switch',
                description: (
                  <>
                    Check this box if the {dynamicIrcName?.settings.erc_name}{' '}
                    operates from a separate location.
                    <br />
                    If unchecked, the institutions address will be used.
                  </>
                ),
                ...form.getInputProps('is_teaching_facility', {
                  type: 'checkbox',
                }),
                manualControls: {
                  checked(field) {
                    // @ts-expect-error fix later
                    return !!(Object.keys(field?.updated_value)?.length > 0
                      ? field?.updated_value?.is_teaching_facility
                      : field?.form_value?.is_teaching_facility);
                  },
                  onChange: (field, e) => {
                    dispatch(
                      updatePendingField({
                        ...field,
                        updated_value: {
                          is_teaching_facility: (
                            e as React.ChangeEvent<HTMLInputElement>
                          ).target.checked,
                        },
                        form_value: {
                          is_teaching_facility: (
                            e as React.ChangeEvent<HTMLInputElement>
                          ).target.checked,
                        },
                      }),
                    );
                    if ('target' in (e as React.ChangeEvent<HTMLInputElement>))
                      if (
                        (e as React.ChangeEvent<HTMLInputElement>).target
                          .checked
                      ) {
                        dispatch(
                          updateFollowUpError({
                            id: researchActivityFollowUp?.id,
                            errors: {
                              student_research_project: JSON.stringify(
                                zodValidationInstance,
                              ),
                            },
                          }),
                        );
                      } else {
                        dispatch(
                          updatePendingField({
                            ...studentResearchProjectFieldFollowUp,
                            form_value: {
                              student_research_project: null,
                            },
                            updated_value: {
                              student_research_project: null,
                            },
                            error: null,
                          }),
                        );
                        dispatch(
                          updateFollowUpError({
                            id: researchActivityFollowUp?.id,
                            errors: {
                              student_research_project: null,
                            },
                          }),
                        );
                      }
                  },
                },
              }}
            />

            {isTeachingFacility && (
              <Box mt={rem(24)}>
                <IrcFormElements
                  section="research_activity"
                  elementProps={
                    {
                      id: 'student_research_project',
                      type: 'number',
                      required: true,
                      placeholder: 'eg. 50',
                      label: 'Student Research Projects Annually',
                      allowDecimal: false,
                      ...form.getInputProps('student_research_project'),
                    } as TFormElements
                  }
                  validationSchema={studentResearchProjectSchema(
                    isTeachingFacility,
                  )}
                />
                <HelperText helperText="Include projects where students are the primary investigators." />
              </Box>
            )}
          </Stack>
        </FormGeneratorWithIrcEditWrapper>

        <FormGeneratorWithIrcEditWrapper
          isSection
          sectionName="non_student_research_activity"
        >
          <Stack gap={rem(0)} mb={rem(10)}>
            <IrcFormElements
              section="non_student_research_activity"
              elementProps={
                {
                  id: 'non_student_research_project',
                  label:
                    'Enter the number of non-student research projects conducted annually',
                  type: 'number',
                  placeholder: '...',
                  allowDecimal: false,
                  ...(typeof minNumberResearch === 'number' &&
                  minNumberResearch > 0
                    ? { withAsterisk: true }
                    : {}),
                  ...form.getInputProps('non_student_research_project'),
                } as TFormElements
              }
              validationSchema={nonStudentResearchProjectSchema({
                minimumResearcherNumber: minNumberResearch,
              })}
            />
            <HelperText
              helperText={`Institutions conducting fewer than ${
                typeof (settings as { min_research_required?: number })
                  ?.min_research_required === 'number'
                  ? (settings as { min_research_required: number })
                      .min_research_required
                  : 0
              } projects may benefit from submitting proposals to nearby ${dynamicIrcName?.settings?.erc_name} instead of creating a new one.`}
            />
          </Stack>

          {(type === 'register' ||
            ((type === 'edit' || type === 'update' || type === 'renew') &&
              irc?.is_new_irc)) && (
            <IrcFormElements
              section="non_student_research_activity"
              elementProps={
                {
                  type: 'file',
                  id: 'research_documents',
                  DropzoneProps: {
                    accept: {
                      'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                      'application/msword': ___ACCEPTED_WORD_FILE_EXTENSIONS__,
                    },
                  },
                  ...spreadOnCondition(
                    !!minNumberResearch &&
                      typeof minNumberResearch === 'number' &&
                      minNumberResearch > 0,
                    { withAsterisk: true },
                  ),
                  label: 'Upload Proof of Research Completed',
                  buttonContent: 'Upload File',
                  description:
                    'Upload a file containing the details of research projects conducted at your institution.',
                  ...form.getInputProps('research_documents'),
                } as TFormElementsOf<'file'>
              }
              validationSchema={followUpResearchDocumentSchema({
                minimumResearcherNumber: minNumberResearch,
              })}
            />
          )}
        </FormGeneratorWithIrcEditWrapper>
      </Stack>
    </Stack>
  );
};

export default ResearchActivity;
