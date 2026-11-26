import { ROLES } from '@/constants/protocols';
import { IResponse } from '@/interface/api.interface';
import {
  IGrandProtocol,
  IProtocolPermissions,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import useProtocolReview, {
  IProtocolQueryOptions,
  useProtocolQuery,
} from '@/queries/protocolQuery';
import { UseQueryOptions } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';

export default function useRole<T extends 'form' | 'review' = 'review'>(
  protocolId?: ID,
  options?: {
    queryOptions?: T extends 'review'
      ? Omit<Partial<UseQueryOptions<IResponse<IGrandProtocol>>>, 'enabled'> & {
          enabled?: boolean;
        }
      : IProtocolQueryOptions;
    type?: T;
  },
): [ROLES, IProtocolPermissions] {
  const { id } = useParams<ProtocolReviewParams>();
  let protocolData: IGrandProtocol | null | undefined = null;
  // `options.type` is fixed for each caller, so the same hook runs on every
  // render of a given component.
  if (options?.type === 'form') {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- type is fixed per caller (see above)
    protocolData = useProtocolQuery(
      protocolId,
      options?.queryOptions as IProtocolQueryOptions,
    )?.data?.data;
  } else {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- type is fixed per caller (see above)
    protocolData = useProtocolReview({
      protocolId: protocolId || (id as ID),
      options: options?.queryOptions as Omit<
        Partial<UseQueryOptions<IResponse<IGrandProtocol>>>,
        'enabled'
      > & {
        enabled?: boolean;
      },
    })[0];
  }
  const protocolPermissions = protocolData?.permissions || {
    can_comment: false,
    can_delete: false,
    can_read: false,
    can_update: false,
    can_write: false,
    can_read_comment: false,
    can_editanddeletecomment: false,
    role: ROLES.SUBMITTER,
  };

  return [protocolPermissions?.role, protocolPermissions];
}
