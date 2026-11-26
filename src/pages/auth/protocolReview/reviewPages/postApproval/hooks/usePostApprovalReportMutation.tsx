import { IResponse } from '@/interface/api.interface';
import { ProtocolPostApprovalParams } from '@/interface/protocol.interface';
import { ROUTEMAP } from '@/route-names';
import { TPostApprovalReportForm } from '@/validations/protocol/postApproval.validation';
import cax from '@libs/cax';
import {
  mutationOptions,
  useMutation,
  UseMutationOptions,
} from '@tanstack/react-query';
import { createRoutePath } from '@utils/route.utils';
import { AxiosError, AxiosResponse } from 'axios';
import { NavigateFunction, useNavigate, useParams } from 'react-router-dom';
import { PostApprovalReport } from '../protocolPostApproval.interface';

interface PostApprovalReportMutation {
  options: Partial<
    UseMutationOptions<
      IResponse<PostApprovalReport>,
      IResponse<PostApprovalReport>,
      TPostApprovalReportForm
    >
  >;
}

export const postApprovalReportsMutationOptions = (
  options: PostApprovalReportMutation['options'] | undefined,
  {
    url,
    navigate,
    params,
  }: {
    url?: string;
    navigate: NavigateFunction;
    params: ProtocolPostApprovalParams;
  },
) => {
  const submitUrl = url || '/protocols/actionable-reports/';

  return mutationOptions({
    mutationKey: ['protocol-post-approval-reports'],
    mutationFn: async (data: TPostApprovalReportForm) =>
      cax()
        .post(submitUrl, data)
        .then((res: AxiosResponse<IResponse<PostApprovalReport>>) => res.data)
        .catch((err: AxiosError<IResponse<PostApprovalReport>>) => {
          throw err.response?.data as IResponse<PostApprovalReport>;
        }),
    onSuccess(data) {
      navigate(
        createRoutePath(
          {
            id: data.data.protocol as string,
            reportType: params.reportType,
          },
          ROUTEMAP.PROTOCOL_REVIEW_POST_APPROVAL_ROUTE,
        ),
      );
    },
    ...options,
  });
};

export function usePostApprovalReportsMutation(options?: {
  mutationOptions?: PostApprovalReportMutation['options'];
  url?: string;
}) {
  const navigate = useNavigate();
  const params = useParams<ProtocolPostApprovalParams>();
  const postAppprovalReportMutation = useMutation(
    postApprovalReportsMutationOptions(options?.mutationOptions, {
      url: options?.url,
      navigate,
      params: params as ProtocolPostApprovalParams,
    }),
  );

  return postAppprovalReportMutation;
}
