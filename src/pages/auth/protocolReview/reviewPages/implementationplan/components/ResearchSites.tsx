import { formatInstitutionName } from '@utils/irc.utils';
import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import useTranslation from '@hooks/useTranslation';
import { Grid, Paper, rem, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';
import Province from './provinces';

type TFieldLike = { value?: unknown } | undefined;

/** The site's institute shown as "Institute, District" */
function withDistrict<T extends object>(institution: T): T {
  const site = institution as Record<string, TFieldLike>;
  const name = site.institution_name;
  if (!name || typeof name !== 'object') return institution;
  return {
    ...institution,
    institution_name: {
      ...name,
      value: formatInstitutionName(
        name.value as string,
        site.district?.value as string,
      ),
    },
  };
}

export default function ResearchSites() {
  const { t } = useTranslation();
  const { implementation_plan: implementationPlanData } =
    useSelector(selectProtocolReview);

  const canDisplaySiteInstitutions: boolean =
    implementationPlanData?.research_implementation_type.value ===
      'through_research_institutions' ||
    (implementationPlanData?.research_implementation_type.value ===
      'as_an_independent_researcher' &&
      implementationPlanData?.research_implementation_place.value ===
        'hospital');

  return (
    <Stack mb="sm">
      <Text fz="body_s" fw={500}>
        <Translation tkey="protocolReview.tabs.implementationPlan.researchSites.title" />
      </Text>
      <Paper radius="md" bg="gray.0" p="xs">
        <Province />
        <ReduxViewComponent
          reduxState={implementationPlanData}
          reference="is_multisite"
          type="boolean"
          label={t(
            'protocolReview.tabs.implementationPlan.researchSites.multiSite',
          )}
          mb={rem(12)}
        />

        <ReduxViewComponent
          reduxState={implementationPlanData}
          reference="research_implementation_type"
          type="text"
          label="How is research being implemented?"
          mb={rem(12)}
        />

        {implementationPlanData.research_implementation_type.value ===
          'as_an_independent_researcher' && (
          <ReduxViewComponent
            reduxState={implementationPlanData}
            reference="research_implementation_place"
            type="text"
            label="Where is research being done?"
            mb={rem(12)}
          />
        )}

        {canDisplaySiteInstitutions && (
          <Stack gap={rem(8)} p={rem(8)}>
            <Text fz="body_s" fw={500}>
              Site Institutions
            </Text>
            {Array.isArray(implementationPlanData?.site_institutions?.value) &&
            implementationPlanData?.site_institutions?.value.length > 0 ? (
              <Stack>
                {implementationPlanData?.site_institutions?.value?.map(
                  (institution, index) => (
                    <Paper key={index} bg="gray.1" p="md" radius="md">
                      <Grid>
                        <Grid.Col span={3} p={0}>
                          <ReduxViewComponent
                            reduxState={withDistrict(institution)}
                            reference="institution_name"
                            type="text"
                            label={t(
                              'protocolReview.tabs.implementationPlan.researchSites.institution.institutionName',
                            )}
                          />
                        </Grid.Col>

                        <Grid.Col span={3} p={0}>
                          <ReduxViewComponent
                            reduxState={institution}
                            reference="no_bed"
                            type="text"
                            label={t(
                              'protocolReview.tabs.implementationPlan.researchSites.institution.noOfBeds',
                            )}
                          />
                        </Grid.Col>

                        <Grid.Col span={3} p={0}>
                          <ReduxViewComponent
                            reduxState={institution}
                            reference="contact_person_name"
                            type="text"
                            label={t(
                              'protocolReview.tabs.implementationPlan.researchSites.institution.siteContactName',
                            )}
                          />
                        </Grid.Col>

                        <Grid.Col span={3} p={0}>
                          <ReduxViewComponent
                            reduxState={institution}
                            reference="contact_person_email"
                            type="text"
                            label={t(
                              'protocolReview.tabs.implementationPlan.researchSites.institution.email',
                            )}
                          />
                        </Grid.Col>

                        <Grid.Col span={3} p={0}>
                          <ReduxViewComponent
                            reduxState={institution}
                            reference="contact_person_phone"
                            type="text"
                            label={t(
                              'protocolReview.tabs.implementationPlan.researchSites.institution.siteContactPhone',
                            )}
                          />
                        </Grid.Col>

                        <Grid.Col span={3} p={0}>
                          <ReduxViewComponent
                            reduxState={institution}
                            reference="irc__name"
                            type="text"
                            label="Existing IRCs of the Institution"
                          />
                        </Grid.Col>
                      </Grid>
                    </Paper>
                  ),
                )}
              </Stack>
            ) : (
              <Text>-</Text>
            )}
          </Stack>
        )}
      </Paper>
    </Stack>
  );
}
