import { IListReponse, IResponse } from '@/interface/api.interface';
import { initialIrcFormState } from '@/redux/initialStates';
import { setOrganogramForm } from '@/redux/slices/ircForm.slice';
import { RootState } from '@/redux/store';
import {
  IRCMember,
  IRCMemberShipValidationValue,
  IrcOrganogram,
  ircOrganogramSchema,
} from '@/validations/irc.validation';
import { TFormElements } from '@components/Form/Elements';
import MemberValidationSkeleton from '@components/Loader/member/memberValidationSkeleton';
import MemberShipValidations from '@components/membershipValidations';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import { useUserQuery } from '@hooks/useUserQuery';
import {
  Button,
  Container,
  Divider,
  Paper,
  rem,
  Stack,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconPlus } from '@tabler/icons-react';
import { UseQueryResult } from '@tanstack/react-query';
import { deepCopy } from '@utils/objectUtils';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import IrcFormElements from '../components/IrcFormElements';
import AuthFooter from '../Footer';
import formNavigator from '../utils/formNavigator';
import { transfromOrganogramFormData } from '../utils/ircMembershipForm.utils';
import { refetchIrcAndUpdateReduxStore } from '../utils/utils';
import AddMember from './AddMember';
import Member from './Member';

function IrcMembershipFields({ form }: PropsWithForm<IrcOrganogram>) {
  const navigate = useNavigate();
  // Read once at the top: hooks must not be called conditionally in JSX
  const params = useParams();
  const { type } = params;
  const theme = useMantineTheme();
  const userData = useUserQuery();
  const { draftIrcData, pendingApprovalIrc, myActiveIrc } = useSelector(
    (state: RootState) => state.irc,
  );
  const { ircOrganogram } = useSelector((state: RootState) => state.ircForm);
  const irc = ['update', 'renew'].includes(type as string)
    ? myActiveIrc
    : draftIrcData || pendingApprovalIrc;

  const members = useFetch<'get', IListReponse<IRCMember>>(
    `/irc/members/`,
    'get',
    {
      enabled: !!irc?.id,
    },
    `irc=${irc?.id}&status=active`,
  );

  const membershipValidation = useFetch<
    'get',
    IResponse<{ [key: string]: IRCMemberShipValidationValue }>
  >(`/irc/${irc?.id}/membership-validation`, 'get', {
    enabled: !!irc?.id,
  });

  useEffect(() => {
    if (!irc?.id) navigate(`/irc/${type}/institutional-profile`);
  }, [navigate, irc?.id]);

  useEffect(() => {
    if (ircOrganogram) {
      form.setValues(ircOrganogram);
      form.resetDirty(ircOrganogram);
    }
  }, []);

  const allMembers =
    members?.data?.data?.results?.sort((a) => {
      if (
        a.role === 'admin' &&
        String(a.profile.id) === String(userData?.data?.data?.id)
      )
        return -1;
      return 0;
    }) || [];
  const { settings } = usePlatformSettings();
  return (
    <>
      <Container data-testid="irc-membership-container">
        <Stack pb="xl" data-testid="irc-membership-stack">
          <Stack gap={0} data-testid="irc-membership-header">
            <Title order={5} data-testid="irc-membership-title">
              Membership
            </Title>
            <Text
              c="dimmed"
              fz="body_s"
              data-testid="irc-membership-description"
            >
              Add members who are already registered on the platform.
              <br /> All members must have completed training in research ethics
              to be eligible for {settings?.erc_name} membership.
            </Text>
          </Stack>
          {membershipValidation.isLoading ? (
            <>
              <MemberValidationSkeleton data-testid="irc-membership-skeleton" />
            </>
          ) : (
            <>
              {irc?.id && (
                <MemberShipValidations
                  data-testid="irc-membership-validations"
                  id={irc?.id}
                />
              )}
            </>
          )}

          <Button
            variant="outline"
            style={{ alignSelf: 'flex-start' }}
            leftSection={<IconPlus />}
            size="lg"
            data-testid="add-member-button"
            fz="body_s"
            // disabled={type === 'edit'}
            onClick={() =>
              modals.open({
                modalId: 'add-member',
                size: 'lg',
                title: null,
                withCloseButton: false,
                children: (
                  <AddMember
                    irc={irc}
                    refetchValidation={membershipValidation.refetch}
                    refetchMembers={members.refetch}
                    members={
                      (members.data as IListReponse<IRCMember>)?.data
                        ?.results || []
                    }
                  />
                ),
                centered: true,
              })
            }
          >
            Add Member
          </Button>
          <Divider my="md" data-testid="irc-divider" />
          {allMembers?.map(
            (member) =>
              irc && (
                <Member
                  data-testid="irc-members-list"
                  irc={irc}
                  key={member.id}
                  member={member}
                  refetchValidation={
                    membershipValidation.refetch as UseQueryResult['refetch']
                  }
                  refetchMembers={members.refetch as UseQueryResult['refetch']}
                />
              ),
          )}
          {type !== 'system-flag' && (
            <Paper
              bg="gray.0"
              p={rem(16)}
              radius={theme.radius.xl}
              mb={rem(16)}
              data-testid="irc-organogram-upload"
            >
              <IrcFormElements
                elementProps={
                  {
                    id: 'institute_organogram',
                    label: 'Upload Organogram',
                    type: 'file',
                    required: true,

                    DropzoneProps: {
                      multiple: false,
                      accept: {
                        'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                        'application/msword':
                          ___ACCEPTED_WORD_FILE_EXTENSIONS__,
                      },
                    },
                    description: `Provide an organizational chart showing the structure of the ${settings?.erc_name}, its members, and how it fits within your institution.`,
                    buttonContent: 'Upload Organogram',
                    ...form.getInputProps('institute_organogram'),
                  } as TFormElements
                }
                validationSchema={
                  ircOrganogramSchema({ params }).shape.institute_organogram
                }
              />
            </Paper>
          )}
        </Stack>
      </Container>
      <AuthFooter data-testid="irc-membership-footer" />
    </>
  );
}

const IrcMembership = withForm<IrcOrganogram>({
  url: '/irc',
  mode: 'controlled',
  name: 'ircOrganogram',
  submitButton: {
    custom: true,
  },
  validationSchema: ({ params }) => ircOrganogramSchema({ params }),
  initialValues: deepCopy(initialIrcFormState.ircOrganogram),
  onValuesChange: (values, _, dispatch) => {
    dispatch(setOrganogramForm(values));
  },
  transformData: transfromOrganogramFormData,
  postSubmissionOptions: {
    onSuccess(data, { navigate, params, searchParams, dispatch }) {
      refetchIrcAndUpdateReduxStore({ ircId: data?.data?.id as ID, dispatch });
      formNavigator(navigate, {
        searchParams,
        type: params.type,
        nextStep: 'supporting-documents',
        ircId: data?.data?.id as ID,
      });
    },
  },
})({ Component: IrcMembershipFields });

export default IrcMembership;
