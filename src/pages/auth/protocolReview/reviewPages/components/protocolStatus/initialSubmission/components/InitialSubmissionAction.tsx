import { PROTOCOL_STATUS } from '@/constants/protocols';
import { IResponseError } from '@/interface/api.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { protocolReViewQueryOptions } from '@/queries/protocolQuery';
import Translation from '@components/Translation';
import { commentOnFieldQueryOptions } from '@hooks/comments/useFieldComment';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import { Button, Checkbox, Stack } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import useConflictOfInterest from '@pages/auth/protocolReview/hooks/useConflictOfInterest';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconArrowRight } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { AxiosError } from 'axios';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import AstSecretaryInitialSubmissionAction from './AstSecretaryInitialSubmissionAction';
import SecretaryInitialSubmissionAction from './SecretaryInitialSubmissionAction';

export default function ProtocolStatusInitialSubmissionAction() {
  const { id } = useParams<ProtocolReviewParams>();
  const [isAssigned, setIsAssigned] = useState<boolean>(false);
  const { isAssistantSecretaryRole, isPureSecretaryRole, protocol, status } =
    useProtocolReviewUtils({
      protocolId: id,
    });
  const { iHaveCOI } = useConflictOfInterest();

  async function handleAssign() {
    try {
      const res = await cax().get(`protocols/about/${id}/assign-to-me/`);
      if (res.status === 200) {
        showNotification({
          title: 'Protocol Assigned',
          message: 'Protocol assigned to you successfully',
          color: 'green',
        });
        queryClient.fetchQuery(commentOnFieldQueryOptions(id as ID));
        queryClient.invalidateQueries({
          queryKey: protocolReViewQueryOptions(id as ID).queryKey,
        });
      }
    } catch (err) {
      toastError((err as AxiosError).response?.data as IResponseError);
    }
  }
  const isProtocolActionable =
    isPureSecretaryRole &&
    !iHaveCOI &&
    !protocol?.review_and_approval?.has_assigned_ms &&
    (status === PROTOCOL_STATUS.INITIAL_SCREENING ||
      !!protocol?.summary?.reassign_ms);

  return (
    <Stack>
      {isProtocolActionable && (
        <Stack w="full" justify="center" align="center">
          <Checkbox
            label={
              <Translation tkey="protocolReview.statusPage.initialSubmission.checkBoxLabel" />
            }
            checked={isAssigned}
            onChange={(e) => setIsAssigned(e.currentTarget.checked)}
          />

          <Button
            type="button"
            size="sm"
            variant="filled"
            onClick={handleAssign}
            rightSection={<IconArrowRight size={16} color="white" />}
            disabled={!isAssigned}
          >
            <Translation tkey="protocolReview.statusPage.initialSubmission.buttonLabel" />
          </Button>
        </Stack>
      )}
      {status === PROTOCOL_STATUS.INITIAL_SCREENING &&
        protocol?.review_and_approval?.has_assigned_ms && (
          <>
            {isAssistantSecretaryRole && (
              <AstSecretaryInitialSubmissionAction />
            )}
            {isPureSecretaryRole && <SecretaryInitialSubmissionAction />}
          </>
        )}
    </Stack>
  );
}
