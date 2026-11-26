import { IListReponse } from '@/interface/api.interface';
import { TFollowUps } from '@/validations/followup.validation';
import useIrc from '@hooks/useIrc';
import { UseQueryOptions } from '@tanstack/react-query';
import { getIrcStatus, IRCSTATUS } from '@utils/irc.utils';
import { useRolePermission } from '@utils/rolePermissions';
import { AxiosResponse } from 'axios';
import { useCallback, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import useFollowUps from '../hooks/useFollowUps';

export default function useFollowUpHook({
  ircId,
  isRenewal = false,
  options,
}: {
  ircId?: ID;
  isRenewal?: boolean;
  options?: Partial<UseQueryOptions<AxiosResponse<IListReponse<TFollowUps>>>>;
}) {
  const { id } = useParams();
  const ircID = useMemo(() => ircId || id, [id, ircId]);
  const irc = useIrc({ ircId: ircID as ID, options: { enabled: !!ircID } });
  const status = getIrcStatus(irc?.data?.data);
  const { isSuperAdmin } = useRolePermission({ ircId: ircID as ID });
  const { allFollowUps } = useFollowUps({
    irc: ircID as ID,
    isSuperAdmin,
    all: true,
    isRenewal,
    options,
  });
  // Follow-ups only apply while pending approval or under renewal. The hooks
  // below run on every render (the IRC data loads later, so a conditional
  // hook call would change the hook order) and return the inactive result
  // otherwise.
  const isActive = !!(
    status?.includes(IRCSTATUS.PENDING_APPROVAL) ||
    irc?.data?.data?.under_renewal
  );
  const isStageSubmission =
    status === IRCSTATUS.PENDING_APPROVAL_INITIAL_SUBMISSION ||
    status === IRCSTATUS.PENDING_APPROVAL_REVISED_SUBMISSION ||
    status === IRCSTATUS.ACTIVE_INITIAL_SUBMISSION ||
    status === IRCSTATUS.ACTIVE_REVISED_SUBMISSION;

  const followUpWithField = useCallback(
    (fieldName: string | undefined): TFollowUps | undefined => {
      if (!isActive || !fieldName) return;
      return allFollowUps?.find((item) =>
        item?.is_section
          ? String(item?.section) === String(fieldName)
          : String(item?.fields?.[0]?.field_name) === String(fieldName),
      );
    },
    [allFollowUps, isActive],
  );

  const hasFollowUpSubmittedBySU = useCallback(
    (fieldName: string | undefined): boolean => {
      if (!isActive) return false;
      const followUp = followUpWithField(fieldName);
      return !!followUp?.submitted;
    },
    [followUpWithField, isActive],
  );

  const canMarkFollowUp = useCallback(
    (fieldName: string | undefined): boolean => {
      if (!isActive || !fieldName || !isSuperAdmin || !isStageSubmission)
        return false;
      const followUp = followUpWithField(fieldName);
      return !followUp;
    },
    [followUpWithField, isActive, isSuperAdmin, isStageSubmission],
  );

  const canUpdateFollowUp = useCallback(
    (fieldName: string | undefined): boolean => {
      if (!isActive || !fieldName || !isSuperAdmin || !isStageSubmission)
        return false;
      const followUp = followUpWithField(fieldName);
      return !followUp?.submitted;
    },
    [followUpWithField, isActive, isSuperAdmin, isStageSubmission],
  );

  return {
    hasFollowUpSubmittedBySU,
    followUpWithField,
    canMarkFollowUp,
    canUpdateFollowUp,
  };
}
