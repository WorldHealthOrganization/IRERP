import { IRC } from '@/interface/irc.interface';
import { RootState } from '@/redux/store';
import { TFollowUps } from '@/validations/followup.validation';
import MediaPreviewAction from '@components/MediaPreviewAction';
import ProtectedImage from '@components/ProtectedImage';
import {
  getVideoMimeType,
  isVideo,
} from '@components/Form/FileInput/utils/checkFileType';
import useIrc from '@hooks/useIrc';
import { Card, Grid, Group, rem, Text, useMantineTheme } from '@mantine/core';
import { IconNotes } from '@tabler/icons-react';
import { isNotEmptyArray } from '@utils/array.utils';
import { useRolePermission } from '@utils/rolePermissions';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { getFollowUpFieldsColor } from '../utils/followUp.utils';
import useFollowUpHook from '../utils/useFollowUpHook';
import CommitmentLetter from './components/commitmentLetter';
import DocumentFollowupAction from './components/documentFollowupAction';
import PaymentProof from './components/PaymentProof';

const IrcSupportingDocuments = () => {
  const theme = useMantineTheme();
  const { id } = useParams();
  const ircDetails = useIrc({ ircId: id as ID, options: { enabled: !!id } });
  const { isSuperAdmin } = useRolePermission({ ircId: id });
  const renewals = useSelector((state: RootState) => state.renewal.renewals);
  const { canMarkFollowUp, canUpdateFollowUp, followUpWithField } =
    useFollowUpHook({
      ircId: id,
      isRenewal: ircDetails?.data?.data?.under_renewal,
      options: { enabled: !!ircDetails },
    });

  const paymentProof = isNotEmptyArray(renewals)
    ? ircDetails?.data?.data?.supporting_document?.payment_proof.concat(
        ircDetails?.data?.data?.renewal_payment_proof,
      )
    : ircDetails?.data?.data?.supporting_document?.payment_proof;

  const commitmentLetter = isNotEmptyArray(renewals)
    ? ircDetails?.data?.data?.supporting_document?.commitment_letter?.concat(
        ircDetails?.data?.data?.renewal_commitment_letter,
      )
    : ircDetails?.data?.data?.supporting_document?.commitment_letter;

  return (
    <>
      <Grid>
        {Array.isArray(commitmentLetter) && commitmentLetter?.length > 0 && (
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <CommitmentLetter
              commitmentLetter={commitmentLetter}
              ircDetails={ircDetails?.data?.data as IRC}
            />
          </Grid.Col>
        )}
        {Array.isArray(paymentProof) && paymentProof?.length > 0 && (
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <PaymentProof
              paymentProof={paymentProof}
              ircDetails={ircDetails?.data?.data as IRC}
            />
          </Grid.Col>
        )}
        {Array.isArray(
          ircDetails?.data?.data?.supporting_document?.meeting_room_photos,
        ) &&
          ircDetails?.data?.data?.supporting_document?.meeting_room_photos
            ?.length > 0 && (
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <Card
                radius={rem(16)}
                shadow="sm"
                withBorder
                bg={
                  getFollowUpFieldsColor(
                    followUpWithField('meeting_room_photos'),
                    isSuperAdmin,
                    {
                      theme,
                    },
                  )?.bg || 'transparent'
                }
                style={{
                  borderWidth: 1,
                  borderColor:
                    getFollowUpFieldsColor(
                      followUpWithField('meeting_room_photos'),
                      isSuperAdmin,
                      {
                        theme,
                      },
                    )?.border || theme.colors.gray[2],
                }}
                p={rem(24)}
              >
                <Group justify="space-between" mb={rem(16)}>
                  <Group gap={rem(8)} mb={rem(16)}>
                    <IconNotes size={22} color="gray" />
                    <Text size="body_l" fw={600}>
                      Meeting Rooms
                    </Text>
                  </Group>
                  <DocumentFollowupAction
                    data={
                      followUpWithField('meeting_room_photos') as TFollowUps
                    }
                    canMarkFollowUp={canMarkFollowUp('meeting_room_photos')}
                    canUpdateFollowUp={canUpdateFollowUp('meeting_room_photos')}
                    ircDetails={ircDetails?.data?.data}
                    currentValue={
                      ircDetails?.data?.data?.supporting_document
                        ?.meeting_room_photos
                    }
                    fieldName="meeting_room_photos"
                    fieldTitle="Meeting Rooms"
                    fieldGroup="supporting-documents"
                  />
                </Group>
                <Grid>
                  {Array.isArray(
                    ircDetails.data?.data?.supporting_document
                      ?.meeting_room_photos,
                  ) &&
                    ircDetails?.data?.data?.supporting_document?.meeting_room_photos.map(
                      (item) => (
                        <Grid.Col span={4} key={item.id}>
                          <MediaPreviewAction
                            src={item.file}
                            fileName={item.title}
                          >
                            {isVideo(item.file) ? (
                              <ProtectedImage
                                type="video"
                                src={item.file}
                                accept={getVideoMimeType(item.file)}
                                controls
                                style={{
                                  height: 177,
                                  width: 'auto',
                                  objectFit: 'cover',
                                  borderRadius: 8,
                                }}
                              />
                            ) : (
                              <ProtectedImage
                                style={{
                                  border: '1px solid gray.2',
                                }}
                                src={item.file}
                                alt={item.title}
                                h={177}
                                radius="md"
                                fit="cover"
                              />
                            )}
                          </MediaPreviewAction>
                        </Grid.Col>
                      ),
                    )}
                </Grid>
              </Card>
            </Grid.Col>
          )}
        {Array.isArray(
          ircDetails.data?.data?.supporting_document?.office_photos,
        ) &&
          ircDetails.data?.data?.supporting_document?.office_photos?.length >
            0 && (
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <Card
                radius={rem(16)}
                shadow="sm"
                withBorder
                bg={
                  getFollowUpFieldsColor(
                    followUpWithField('office_photos'),
                    isSuperAdmin,
                    {
                      theme,
                    },
                  )?.bg || 'transparent'
                }
                style={{
                  borderWidth: 1,
                  borderColor:
                    getFollowUpFieldsColor(
                      followUpWithField('office_photos'),
                      isSuperAdmin,
                      {
                        theme,
                      },
                    )?.border || theme.colors.gray[2],
                }}
                p={{ base: rem(16), sm: rem(24) }}
              >
                <Group justify="space-between" mb={rem(16)}>
                  <Group gap={rem(8)} mb={rem(16)}>
                    <IconNotes size={22} color="gray" />
                    <Text size="body_l" fw={600}>
                      Office Space
                    </Text>
                  </Group>
                  <DocumentFollowupAction
                    data={followUpWithField('office_photos') as TFollowUps}
                    canMarkFollowUp={canMarkFollowUp('office_photos')}
                    canUpdateFollowUp={canUpdateFollowUp('office_photos')}
                    ircDetails={ircDetails?.data?.data}
                    currentValue={
                      ircDetails?.data?.data?.supporting_document?.office_photos
                    }
                    fieldName="office_photos"
                    fieldTitle="Office Space"
                    fieldGroup="supporting-documents"
                  />
                </Group>
                <Grid data-testid="protected-image">
                  {Array.isArray(
                    ircDetails.data?.data?.supporting_document?.office_photos,
                  ) &&
                    ircDetails.data?.data?.supporting_document?.office_photos.map(
                      (item) => (
                        <Grid.Col span={4} key={item.id}>
                          <MediaPreviewAction
                            src={item.file}
                            fileName={item.title}
                          >
                            {isVideo(item.file) ? (
                              <ProtectedImage
                                type="video"
                                src={item.file}
                                accept={getVideoMimeType(item.file)}
                                controls
                                style={{
                                  height: 177,
                                  width: 'auto',
                                  objectFit: 'cover',
                                  borderRadius: 8,
                                }}
                              />
                            ) : (
                              <ProtectedImage
                                style={{
                                  border: '1px solid gray.2',
                                }}
                                src={item.file}
                                alt={item.title}
                                h={177}
                                radius="md"
                                fit="cover"
                              />
                            )}
                          </MediaPreviewAction>
                        </Grid.Col>
                      ),
                    )}
                </Grid>
              </Card>
            </Grid.Col>
          )}
        {Array.isArray(
          ircDetails?.data?.data?.supporting_document?.storage_facility_photos,
        ) &&
          ircDetails?.data?.data?.supporting_document?.storage_facility_photos
            ?.length > 0 && (
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <Card
                radius={rem(16)}
                shadow="sm"
                withBorder
                bg={
                  getFollowUpFieldsColor(
                    followUpWithField('storage_facility_photos'),
                    isSuperAdmin,
                    {
                      theme,
                    },
                  )?.bg || 'transparent'
                }
                style={{
                  borderWidth: 1,
                  borderColor:
                    getFollowUpFieldsColor(
                      followUpWithField('storage_facility_photos'),
                      isSuperAdmin,
                      {
                        theme,
                      },
                    )?.border || theme.colors.gray[2],
                }}
                p={rem(24)}
              >
                <Group justify="space-between" mb={rem(16)}>
                  <Group gap={rem(8)} mb={rem(16)}>
                    <IconNotes size={22} color="gray" />
                    <Text size="body_l" fw={600}>
                      Storage Facilities
                    </Text>
                  </Group>
                  <DocumentFollowupAction
                    data={
                      followUpWithField('storage_facility_photos') as TFollowUps
                    }
                    canMarkFollowUp={canMarkFollowUp('storage_facility_photos')}
                    canUpdateFollowUp={canUpdateFollowUp(
                      'storage_facility_photos',
                    )}
                    ircDetails={ircDetails?.data?.data}
                    currentValue={
                      ircDetails?.data?.data?.supporting_document
                        ?.storage_facility_photos
                    }
                    fieldName="storage_facility_photos"
                    fieldTitle="Storage Facilities"
                    fieldGroup="supporting-documents"
                  />
                </Group>
                <Grid>
                  {Array.isArray(
                    ircDetails?.data?.data?.supporting_document
                      ?.storage_facility_photos,
                  ) &&
                    ircDetails?.data?.data?.supporting_document?.storage_facility_photos?.map(
                      (item) => (
                        <Grid.Col span={4} key={item.id}>
                          <MediaPreviewAction
                            src={item.file}
                            fileName={item.title}
                          >
                            {isVideo(item.file) ? (
                              <ProtectedImage
                                type="video"
                                src={item.file}
                                accept={getVideoMimeType(item.file)}
                                controls
                                style={{
                                  height: 177,
                                  width: 'auto',
                                  objectFit: 'cover',
                                  borderRadius: 8,
                                }}
                              />
                            ) : (
                              <ProtectedImage
                                style={{
                                  border: '1px solid gray.2',
                                }}
                                src={item.file}
                                alt={item.title}
                                h={177}
                                radius="md"
                                fit="cover"
                              />
                            )}
                          </MediaPreviewAction>
                        </Grid.Col>
                      ),
                    )}
                </Grid>
              </Card>
            </Grid.Col>
          )}
      </Grid>
    </>
  );
};

export default IrcSupportingDocuments;
