import { formatInstitutionName } from '@utils/irc.utils';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useIrc from '@hooks/useIrc';
import { Anchor, Divider, Grid, rem, Stack, Text } from '@mantine/core';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { useParams } from 'react-router-dom';
import FieldWithMarkFollowUp from '../FieldWithMarkFollowUp';
import AccrediatingFields from './AccrediatingFields';
import AddressFields from './AddressFields';
import AuthorityLetterFields from './AuthorityLetterFields';
import ContactPersonFields from './ContactPersonFields';
import DirectorFields from './DirectorFields';
import JuridictionScopeFields from './JuridictionScopeFields';
import ProofOfRegistrationFields from './ProofOfRegistrationFields';
import ResearchScopeFields from './ResearchScopeFields';
import DetailSkeleton from './components/skeleton';

const IrcDetails = () => {
  const { id } = useParams();
  const { settings } = usePlatformSettings();
  const ircDetails = useIrc({
    ircId: id as ID,
    options: { enabled: !!id },
  });

  const researchScope = {
    scope_non_intervention: ircDetails?.data?.data?.scope_non_intervention,
    scope_intervention: ircDetails?.data?.data?.scope_intervention,
  };

  const ircAddress = !ircDetails?.data?.data?.is_irc_located_outside_institute
    ? { country: null, state: null, city: null, street_address: null }
    : ircDetails?.data?.data?.address;

  const ircAddressValue = {
    ...ircAddress,
    room_no: ircDetails?.data?.data?.room_no,
    is_irc_located_outside_institute:
      ircDetails?.data?.data?.is_irc_located_outside_institute,
  };

  return (
    <>
      {!ircDetails.isFetched ? (
        <DetailSkeleton />
      ) : (
        <>
          <Stack gap={rem(0)}>
            <Text size={'body_m'} fw={600} mb={rem(16)}>
              Institute Details
            </Text>
            <Grid>
              <Grid.Col span={{ base: 12, xs: 6, sm: 4 }}>
                <Stack gap={rem(8)}>
                  {Array.isArray(ircDetails?.data?.data?.authority_letter) &&
                    ircDetails?.data?.data?.authority_letter.length > 0 && (
                      <FieldWithMarkFollowUp
                        ircDetails={ircDetails?.data?.data}
                        fieldName="authority_letter"
                        fieldGroup="institutional-profile"
                        fieldTitle="Authority Letter"
                        showTitle={false}
                        component={AuthorityLetterFields}
                        value={ircDetails?.data?.data?.authority_letter}
                      />
                    )}
                  {Array.isArray(
                    ircDetails?.data?.data?.irc_registration_document,
                  ) &&
                    ircDetails?.data?.data?.irc_registration_document?.length >
                      0 && (
                      <FieldWithMarkFollowUp
                        ircDetails={ircDetails?.data?.data}
                        fieldName="irc_registration_document"
                        fieldGroup="institutional-profile"
                        fieldTitle="Proof of Registration"
                        showTitle={false}
                        component={ProofOfRegistrationFields}
                        value={
                          ircDetails?.data?.data?.irc_registration_document
                        }
                      />
                    )}
                </Stack>
              </Grid.Col>
              <Grid.Col span={{ base: 12, xs: 6, sm: 4 }}>
                <Stack gap={rem(8)}>
                  <FieldWithMarkFollowUp
                    ircDetails={ircDetails?.data?.data}
                    fieldName="institution"
                    fieldGroup="institutional-profile"
                    fieldTitle="Institution Name"
                    value={
                      ircDetails?.data?.data?.institution?.name
                        ? formatInstitutionName(
                            ircDetails?.data?.data?.institution?.name,
                            ircDetails?.data?.data?.institution?.city,
                          )
                        : '-'
                    }
                  />
                  <FieldWithMarkFollowUp
                    ircDetails={ircDetails?.data?.data}
                    fieldName="institute_nature"
                    fieldGroup="institutional-profile"
                    fieldTitle="Legal Nature of Institution"
                    value={normalizeSnakeCase(
                      ircDetails?.data?.data?.institution?.institute_nature ??
                        '-',
                    )}
                  />
                  <FieldWithMarkFollowUp
                    ircDetails={ircDetails?.data?.data}
                    fieldName="institute_type"
                    fieldGroup="institutional-profile"
                    fieldTitle="Type of Institution"
                    value={
                      ircDetails?.data?.data?.institution?.institute_type_name
                        ? ircDetails?.data?.data?.institution
                            ?.institute_type_name
                        : '-'
                    }
                  />
                </Stack>
              </Grid.Col>
              <Grid.Col span={{ base: 12, xs: 6, sm: 4 }}>
                <FieldWithMarkFollowUp
                  ircDetails={ircDetails?.data?.data}
                  fieldName="website"
                  fieldGroup="institutional-profile"
                  fieldTitle="Website"
                  value={
                    ircDetails?.data?.data?.institution?.website
                      ? ircDetails?.data?.data?.institution?.website
                      : '-'
                  }
                  component={() => (
                    <Anchor
                      c={'dimmed'}
                      fw={400}
                      size="body_s"
                      underline={
                        ircDetails?.data?.data?.institution?.website
                          ? 'always'
                          : 'never'
                      }
                      style={{
                        textWrap: 'wrap',
                        wordBreak: 'break-word',
                        ...(!ircDetails?.data?.data?.institution?.website && {
                          cursor: 'unset',
                        }),
                      }}
                      {...(ircDetails?.data?.data?.institution?.website && {
                        target: '_blank',
                        href:
                          ircDetails?.data?.data?.institution?.website || '-',
                      })}
                    >
                      {ircDetails?.data?.data?.institution?.website
                        ? ircDetails?.data?.data?.institution?.website
                        : '-'}
                    </Anchor>
                  )}
                />
              </Grid.Col>
            </Grid>
          </Stack>
          <Divider my={rem(28)} />
          <Stack gap={rem(0)}>
            <Text size="body_m" fw={600} mb={rem(16)}>
              {settings?.erc_name} Details
            </Text>
            <Grid>
              <Grid.Col span={{ base: 12, xs: 6, sm: 4 }}>
                <Stack gap={rem(8)}>
                  <FieldWithMarkFollowUp
                    ircDetails={ircDetails?.data?.data}
                    fieldName="name"
                    fieldGroup="irc-details"
                    fieldTitle={`${settings.erc_name} Name`}
                    value={
                      ircDetails?.data?.data?.name
                        ? ircDetails?.data?.data?.name
                        : '-'
                    }
                  />
                  {!ircDetails?.data?.data?.is_new_irc && (
                    <FieldWithMarkFollowUp
                      ircDetails={ircDetails?.data?.data}
                      fieldName="estd_year"
                      fieldGroup="irc-details"
                      fieldTitle="Year of first establishment"
                      value={
                        ircDetails?.data?.data?.estd_year
                          ? ircDetails?.data?.data?.estd_year
                          : '-'
                      }
                    />
                  )}
                  <FieldWithMarkFollowUp
                    ircDetails={ircDetails?.data?.data}
                    fieldName="committee"
                    fieldGroup="irc-details"
                    fieldTitle="Type of Committee"
                    value={
                      ircDetails?.data?.data?.committee_name
                        ? normalizeSnakeCase(
                            ircDetails?.data?.data?.committee_name ?? '',
                          )
                        : '-'
                    }
                  />
                </Stack>
              </Grid.Col>
              <Grid.Col span={{ base: 12, xs: 6, sm: 4 }}>
                <Stack gap={rem(8)}>
                  {/* {ircDetails?.data?.data?.juridiction_scope ===
                    'institution' && (
                    <FieldWithMarkFollowUp
                      ircDetails={ircDetails?.data?.data}
                      fieldName="juridiction_scope"
                      fieldGroup="irc-details"
                      fieldTitle="Jurisdiction Scope"
                      component={() => (
                        <Text
                          c="gray"
                          size="body_s"
                          fw={400}
                          style={{
                            textWrap: 'wrap',
                          }}
                        >
                          {ircDetails?.data?.data?.juridiction_scope
                            ? normalizeCamelCase(
                                ircDetails?.data?.data?.juridiction_scope,
                              )
                            : '-'}
                        </Text>
                      )}
                      value={{
                        juridiction_scope: ircDetails?.data?.data?.juridiction_scope,
                        juridiction_department_name:
                          ircDetails?.data?.data?.juridiction_department_name,
                        juridiction_department_url:
                          ircDetails?.data?.data?.juridiction_department_url,
                      }}
                    />
                  )} */}

                  {/* {ircDetails?.data?.data?.juridiction_scope ===
                    'department' && ( */}
                  <FieldWithMarkFollowUp
                    ircDetails={ircDetails?.data?.data}
                    fieldName="juridiction_scope"
                    fieldGroup="irc-details"
                    fieldTitle="Juridiction Scope"
                    value={{
                      juridiction_scope:
                        ircDetails?.data?.data?.juridiction_scope,
                      juridiction_department_name:
                        ircDetails?.data?.data?.juridiction_scope ===
                        'department'
                          ? ircDetails?.data?.data?.juridiction_department_name
                          : null,
                      juridiction_department_url:
                        ircDetails?.data?.data?.juridiction_scope ===
                        'department'
                          ? ircDetails?.data?.data?.juridiction_department_url
                          : null,
                    }}
                    showTitle={false}
                    isSection={true}
                    section="juridiction_scope"
                    component={JuridictionScopeFields}
                  />
                  {/* )} */}
                  <FieldWithMarkFollowUp
                    ircDetails={ircDetails?.data?.data}
                    fieldName="research_scope"
                    fieldGroup="irc-details"
                    fieldTitle="Research Scope"
                    value={researchScope}
                    showTitle={false}
                    isSection={true}
                    section="research_scope"
                    component={ResearchScopeFields}
                  />
                </Stack>
              </Grid.Col>
              <Grid.Col span={{ base: 12, xs: 6, sm: 4 }}>
                <Stack gap={rem(8)}>
                  <FieldWithMarkFollowUp
                    ircDetails={ircDetails?.data?.data}
                    fieldGroup="irc-details"
                    fieldName="address"
                    fieldTitle={`${settings?.erc_name} Address`}
                    component={AddressFields}
                    value={ircAddressValue}
                    isSection={true}
                    section="address"
                  />
                  {ircDetails?.data?.data?.is_accredited && (
                    <FieldWithMarkFollowUp
                      ircDetails={ircDetails?.data?.data}
                      fieldName="accreditation"
                      fieldGroup="irc-details"
                      fieldTitle="Accrediting Agencies"
                      showTitle={false}
                      component={AccrediatingFields}
                      value={ircDetails?.data?.data?.accreditation}
                    />
                  )}
                </Stack>
              </Grid.Col>
            </Grid>
          </Stack>
          <Divider my={rem(28)} />
          <Grid>
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <Text size={'body_m'} fw={600} mb={rem(8)}>
                Head of Institute/Department
              </Text>
              <FieldWithMarkFollowUp
                ircDetails={ircDetails?.data?.data}
                fieldGroup="irc-details"
                fieldTitle="Head of Institute/Department"
                component={DirectorFields}
                showTitle={false}
                isSection={true}
                value={{
                  ...ircDetails?.data?.data?.director,
                  // is_primary_contact_same_with_hod:
                  //   ircDetails?.data?.data?.director?.is_same_contact_person,
                }}
                fieldName="director"
                section="director"
              />
            </Grid.Col>

            <Grid.Col span={{ base: 12, sm: 6 }}>
              <Text size={'body_m'} fw={600} mb={rem(8)}>
                Contact Person
              </Text>
              <FieldWithMarkFollowUp
                ircDetails={ircDetails?.data?.data}
                fieldGroup="irc-details"
                fieldTitle="Contact Person"
                component={ContactPersonFields}
                showTitle={false}
                isSection={true}
                fieldName="contact_person"
                value={
                  ircDetails?.data?.data?.contact_person &&
                  !ircDetails?.data?.data?.director?.is_same_contact_person
                    ? {
                        ...ircDetails?.data?.data?.contact_person,
                        is_primary_contact_same_with_hod:
                          ircDetails?.data?.data?.director
                            ?.is_same_contact_person,
                      }
                    : {
                        is_primary_contact_same_with_hod: true,
                        first_name: '',
                        middle_name: '',
                        last_name: '',
                        email: '',
                        honorific: '',
                        phone: '',
                      }
                }
                section="contact_person"
              />
            </Grid.Col>
          </Grid>
        </>
      )}
    </>
  );
};

export default IrcDetails;
