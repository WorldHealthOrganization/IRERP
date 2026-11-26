import { ircResearch } from '@/validations/irc.validation';
import useIrc from '@hooks/useIrc';
import {
  Grid,
  NumberFormatter,
  rem,
  Skeleton,
  Stack,
  Text,
} from '@mantine/core';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { useParams } from 'react-router-dom';
import FieldWithMarkFollowUp from '../FieldWithMarkFollowUp';
import ResearchProfileSkeleton from './components/skeleton';
import NonStudentResearchProjects from './NonStudentResearchProjects';
import ResearchActivity from './ResearchActivity';
import ResearchEngagedStatus from './ResearchEngagedStatus';
import ResearchTypeFields from './ResearchTypeFields';

const ResearchProfile = () => {
  const { id } = useParams();
  const ircData = useIrc({ ircId: id as ID, options: { enabled: !!id } });

  const researchDetails =
    ircData?.data?.data?.research_info &&
    ircData?.data?.data?.research_info.length > 0
      ? (ircData?.data?.data?.research_info[0] as ircResearch)
      : ({} as ircResearch);

  const {
    is_teaching_facility,
    student_research_project,
    non_student_research_project,
    research_documents,
  } = researchDetails;

  return (
    <>
      {researchDetails?.has_engaged_in_research ? (
        ircData.isLoading ? (
          <ResearchProfileSkeleton />
        ) : (
          <>
            <Grid mb={rem(32)}>
              <Grid.Col span={{ base: 12, sm: 6 }}>
                <Stack gap="xs">
                  <Text size="caption_l" fw={500}>
                    Does the institute/department engage in research?
                  </Text>

                  {researchDetails?.has_engaged_in_research === null ||
                  undefined ? (
                    <Text>-</Text>
                  ) : (
                    <Text size="body_s" fw={400} c={'gray'}>
                      {researchDetails?.has_engaged_in_research ? 'Yes' : 'No'}
                    </Text>
                  )}
                </Stack>
              </Grid.Col>
            </Grid>

            <Grid>
              <Grid.Col span={{ base: 12, sm: 6 }}>
                <Stack gap={rem(8)}>
                  <Text size="body_l" fw={600}>
                    Faculty and Research Resources
                  </Text>
                  <Stack gap={rem(16)}>
                    <FieldWithMarkFollowUp
                      ircDetails={ircData?.data?.data}
                      fieldName="engaged_faculty_member"
                      fieldGroup="research-profile"
                      fieldTitle="Faculty Involved in Research"
                      value={
                        researchDetails?.engaged_faculty_member
                          ? researchDetails?.engaged_faculty_member
                          : '-'
                      }
                    />
                    <FieldWithMarkFollowUp
                      ircDetails={ircData?.data?.data}
                      fieldName="ethics_trained_members"
                      fieldGroup="research-profile"
                      fieldTitle="Faculty Trained in Research Ethics"
                      value={
                        researchDetails?.ethics_trained_members
                          ? researchDetails?.ethics_trained_members
                          : '-'
                      }
                    />
                    <FieldWithMarkFollowUp
                      ircDetails={ircData?.data?.data}
                      fieldName="phd_holders"
                      fieldGroup="research-profile"
                      fieldTitle="Faculty with PhDs"
                      value={
                        researchDetails?.phd_holders
                          ? researchDetails?.phd_holders
                          : '-'
                      }
                    />
                    <FieldWithMarkFollowUp
                      ircDetails={ircData?.data?.data}
                      fieldName="avg_research_budget"
                      fieldGroup="research-profile"
                      fieldTitle="Annual Research Budget"
                      component={() => (
                        <>
                          <Text c="gray" size="body_s" fw={400}>
                            {
                              researchDetails?.avg_research_budget?.split(
                                '_',
                              )?.[0]
                            }{' '}
                            <NumberFormatter
                              thousandSeparator
                              value={Number(
                                researchDetails?.avg_research_budget?.split(
                                  '_',
                                )?.[1],
                              )}
                              style={{
                                color: 'gray',
                                fontSize: 'body_s',
                                fontWeight: 400,
                              }}
                            />
                          </Text>
                        </>
                      )}
                      value={
                        researchDetails?.avg_research_budget
                          ? normalizeSnakeCase(
                              researchDetails?.avg_research_budget,
                            )
                          : '-'
                      }
                    />
                  </Stack>
                </Stack>
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 6 }}>
                <Stack gap={rem(8)}>
                  <Text size="body_l" fw={500}>
                    Research Activities
                  </Text>
                  <Stack>
                    <FieldWithMarkFollowUp
                      ircDetails={ircData?.data?.data}
                      fieldName="research_activity"
                      fieldGroup="research-profile"
                      fieldTitle="Student Research Activities"
                      value={{
                        is_teaching_facility,
                        student_research_project,
                      }}
                      showTitle={false}
                      isSection={true}
                      section="research_activity"
                      component={() => (
                        <ResearchActivity
                          researchDetails={
                            ircData?.data?.data
                              ?.research_info?.[0] as ircResearch
                          }
                        />
                      )}
                    />
                    <FieldWithMarkFollowUp
                      ircDetails={ircData?.data?.data}
                      fieldName="non_student_research_activity"
                      fieldGroup="research-profile"
                      fieldTitle="Non-Student Research Activities"
                      value={{
                        non_student_research_project,
                        research_documents,
                      }}
                      showTitle={false}
                      isSection={true}
                      section="non_student_research_activity"
                      component={() => (
                        <NonStudentResearchProjects
                          researchDetails={
                            ircData?.data?.data
                              ?.research_info?.[0] as ircResearch
                          }
                        />
                      )}
                    />

                    <FieldWithMarkFollowUp
                      ircDetails={ircData?.data?.data}
                      fieldName="research_types"
                      fieldGroup="research-profile"
                      fieldTitle="Type of Research conducted"
                      component={ResearchTypeFields}
                      value={researchDetails?.research_types}
                    />
                  </Stack>
                </Stack>
              </Grid.Col>
            </Grid>
          </>
        )
      ) : ircData.isLoading ? (
        <Skeleton height={rem(262)} width={'100%'} radius="lg" />
      ) : (
        <ResearchEngagedStatus />
      )}
    </>
  );
};

export default ResearchProfile;
