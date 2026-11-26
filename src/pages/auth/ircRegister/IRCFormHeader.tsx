import { IRC } from '@/interface/irc.interface';
import AuthHeader from '@/layouts/auth/Header';
import { RootState } from '@/redux/store';
import {
  AUTH_DASHBOARD,
  AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE,
} from '@/route-names';
import { TField } from '@/validations/followup.validation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import { ActionIcon, Button, Group, Text } from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import { deepCopy, isSomeNull } from '@utils/objectUtils';
import { createRoutePath } from '@utils/route.utils';
import toastError from '@utils/toastError';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import useMyIrcForm from './hooks/useMyIRCForm';
import {
  formSubmitter,
  handleSaveChangesIRCForm,
  ircFormRouteAndFormMap,
  ircFormRoutes,
} from './utils/utils';

const IRCFormHeader = () => {
  const params = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const { settings } = usePlatformSettings();
  const [isSubmitting, setSubmitting] = useState(false);
  const ircFormData = useSelector((state: RootState) => state.ircForm);
  const { myIrc } = useSelector((state: RootState) => state.irc);
  const { fixedFields, alreadyFixedFields } = useSelector(
    (state: RootState) => state.followup,
  );
  const myActiveIrc = useMyIrcForm();
  const irc = params.type === 'update' ? myActiveIrc : myIrc;

  const mutateFixedFollowups = useFetch<'post', unknown>(
    `/irc/followups/mark-as-fixed-save-changes`,
    'post',
    {
      onSuccess: () => {
        navigate(
          createRoutePath(
            {
              id: String(irc?.id),
              type: 'summary',
            },
            AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE,
          ),
        );
        queryClient.refetchQueries({
          queryKey: ['/followups/'],
        });
      },
    },
  );

  const saveChangesCondition = params.type === 'update';

  const field = fixedFields?.find(
    (f: TField) =>
      f?.section === 'contact_person' &&
      f?.field_name === 'is_primary_contact_same_with_hod',
  );

  const isPrimaryContactSameWithHOD =
    field?.updated_value?.is_primary_contact_same_with_hod ??
    field?.value?.is_primary_contact_same_with_hod ??
    false;

  async function handleSaveMarkAsFixed() {
    const fixedFollowUpFields = deepCopy(fixedFields);
    const transformedFields = fixedFollowUpFields?.map((field: TField) => {
      if (field?.field_name === 'accreditation') {
        field.updated_value = {
          // @ts-expect-error fix-later
          accreditation: Array.isArray(field?.updated_value?.accreditation)
            ? field?.updated_value?.accreditation?.filter((f) => !isSomeNull(f))
            : [],
        };
      }
      if (field?.section === 'contact_person' && isPrimaryContactSameWithHOD) {
        const fieldName = field.field_name;
        const directorField = [
          ...(alreadyFixedFields ?? []),
          ...(fixedFollowUpFields ?? []),
        ].find(
          (f: TField) => f.section === 'director' && f.field_name === fieldName,
        );

        if (directorField && fieldName) {
          field.updated_value = {
            [fieldName]:
              directorField.updated_value?.[fieldName] ??
              directorField.value?.[fieldName] ??
              '',
          };
        }
      }

      return field;
    });
    mutateFixedFollowups.mutate(transformedFields || []);
  }
  async function handleSubmitIrcForm() {
    try {
      setSubmitting(true);
      if (params?.type === 'edit' || params?.type === 'renew') {
        handleSaveMarkAsFixed();
      } else {
        let isSuccess: boolean;
        if (saveChangesCondition) {
          isSuccess = await handleSaveChangesIRCForm(
            ircFormData,
            dispatch,
            navigate,
            params,
            irc as IRC,
          );
        } else {
          isSuccess = await formSubmitter({
            page: params.step as ircFormRoutes,
            data: ircFormRouteAndFormMap({
              ircFormData,
              formStep: params?.step as ircFormRoutes,
            })?.data,
            // data: ircFormRouteAndFormMap?.[params?.step as string]?.data,
            options: {
              params,
              dispatch,
              navigate,
            },
          });
        }

        const id = searchParams.get('id') || irc?.id;
        if (isSuccess) {
          if ((saveChangesCondition || params?.type === 'system-flag') && id) {
            navigate(`/auth/irc/${id}/summary`);
          } else {
            navigate(AUTH_DASHBOARD);
          }
        }
      }
    } catch (error) {
      toastError({
        error:
          (error instanceof Error && error?.message) ||
          'Failed to update IRC Profile',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthHeader
      leftSection={
        <ActionIcon
          variant="default"
          bg="white"
          radius="xl"
          h={36}
          w={36}
          className="border border-[--mantine-color-gray-2]"
          component={Link}
          to={
            ['update', 'edit', 'system-flag'].includes(params.type as string)
              ? createRoutePath(
                  {
                    id: String(irc?.id),
                    type: 'summary',
                  },
                  AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE,
                )
              : AUTH_DASHBOARD
          }
        >
          <IconX size={16} color="gray" stroke={2} />
        </ActionIcon>
      }
      midSection={
        <Group justify="center" w="100%" className="overflow-hidden">
          <Text w="85%" truncate size="lg" fw={600}>
            {{
              'system-flag': irc?.name,
              edit: irc?.name,
              update: ircFormData?.ircDetailsForm?.name,
              renew: `Renew ${irc?.name}`,
              onboard: `Onboard Existing ${settings?.erc_name || 'IRC'}`,
            }[params.type ?? 'register'] ||
              `Register New ${settings?.erc_name || 'IRC'}`}
          </Text>
        </Group>
      }
      rightSection={
        <Group wrap="nowrap">
          {params.type === 'edit' && (
            <Button
              variant="light"
              disabled={!irc?.id}
              // onClick={() => {
              //   dispatch(resetFollowUps());
              // }}
              component={Link}
              to={createRoutePath(
                {
                  id: String(irc?.id),
                  type: 'summary',
                },
                AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE,
              )}
            >
              Discard Changes
            </Button>
          )}
          <Button
            variant="filled"
            onClick={handleSubmitIrcForm}
            loading={isSubmitting || mutateFixedFollowups.isPending}
            disabled={isSubmitting}
          >
            {saveChangesCondition ? 'Save Changes' : 'Save & Exit'}
          </Button>
        </Group>
      }
    />
  );
};

export default IRCFormHeader;
