import { PROTOCOL_FORM_ROUTE_STEPS } from '@/constants/protocols';
import { IResponse } from '@/interface/api.interface';
import {
  IAboutYourResearch,
  IEthicsAndRiskAssessment,
  IGrandProtocol,
  IImplementaionPlan,
  IMethodology,
  IOverallComment,
  IProtocol,
  IProtocolFeeItem,
  IProtocolForm,
  IProtocolRouting,
  ISponsorAndBudget,
  TAboutYourResearchForm,
  TEthicsAndRiskAssesmentForm,
  TImplementationPlanForm,
  TMethodologyForm,
  TResearchTeamAndContactForm,
  TSponsorAndBudgetForm,
  TSupportingDocumentForm,
} from '@/interface/protocol.interface';
import { AllReadiness } from '@components/ReadinessScore';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import { UseFormReturnType } from '@mantine/form';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import {
  queryOptions,
  useMutation,
  UseMutationOptions,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';
import { deepCopy } from '@utils/objectUtils';
import { AxiosError, AxiosResponse } from 'axios';
import { produce } from 'immer';

const { useProtocolFormContext } = protocolFormContext;

//? grand protocol
export type IProtocolQueryOptions = Partial<
  UseQueryOptions<
    IResponse<IGrandProtocol | null>,
    IResponse<IGrandProtocol | null>,
    IResponse<IGrandProtocol | null>
  >
>;

export const protocolQueryOptions = (
  id?: ID,
  options?: IProtocolQueryOptions,
) =>
  queryOptions({
    ...options,
    queryKey: ['protocols', id],
    queryFn: () =>
      cax()
        .get(
          `protocols/${PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH}/${id}/protocol-object/`,
        )
        .then((res: AxiosResponse<IResponse<IGrandProtocol>>) => res.data)
        .catch((err: AxiosError<IResponse<IGrandProtocol>>) => {
          throw err.response?.data;
        }),
    enabled: !!id,
    staleTime: Infinity,
  });

export const useProtocolQuery = (id?: ID, options?: IProtocolQueryOptions) => {
  return useQuery(protocolQueryOptions(id, options));
};

//? sections

export type GeneralQueryOptionsWithID<
  D = IProtocol,
  T = IResponse<D>,
> = Partial<UseQueryOptions<T, T, T>>;

export const aboutYourResearchQueryOptions = (
  id: ID | undefined,
  options?: GeneralQueryOptionsWithID<IAboutYourResearch>,
) =>
  queryOptions({
    queryKey: ['protocols', PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH],
    queryFn: () =>
      cax()
        .get(`/protocols/about/${id}/`)
        .then((res: AxiosResponse<IResponse<IAboutYourResearch>>) => res.data)
        .catch((err: AxiosError<IResponse<IAboutYourResearch>>) => {
          throw err.response?.data;
        }),
    ...options,
  });

export const useAboutYourResearchQuery = (
  id: ID | undefined,
  options?: GeneralQueryOptionsWithID<IAboutYourResearch>,
) => {
  return useQuery(aboutYourResearchQueryOptions(id, options));
};

export const aboutYourResearchMutationOptions = (
  options?: UseMutationOptions<
    IResponse<IAboutYourResearch>,
    IResponse<IAboutYourResearch>,
    TAboutYourResearchForm
  >,
): UseMutationOptions<
  IResponse<IAboutYourResearch>,
  IResponse<IAboutYourResearch>,
  TAboutYourResearchForm
> => {
  return {
    ...options,
    mutationKey: [PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH],
    mutationFn: (data: TAboutYourResearchForm) =>
      cax()
        ?.[data.id ? 'patch' : 'post']?.(
          `/protocols/${PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH}/${data.id ? data.id + '/' : ''}`,
          data,
        )
        .then((res: AxiosResponse<IResponse<IAboutYourResearch>>) => res.data)
        .catch((err: AxiosError<IResponse<IAboutYourResearch>>) => {
          throw err.response?.data;
        }),
    onSuccess: (data) => {
      queryClient
        .ensureQueryData({
          queryKey: protocolQueryOptions(String(data?.data?.id)).queryKey,
          queryFn: protocolQueryOptions(String(data?.data?.id)).queryFn,
        })
        .then(() => {
          queryClient.setQueryData(
            protocolQueryOptions(String(data?.data?.id)).queryKey,
            // ✅ this is the way
            (oldData) => {
              return produce(oldData, (draft) => {
                if (draft?.data) {
                  draft.data.about = data.data;
                }
              });
            },
          );
        });
    },
  };
};
export const useAboutYourResearchMutation = (
  options?: UseMutationOptions<
    IResponse<IAboutYourResearch>,
    IResponse<IAboutYourResearch>,
    TAboutYourResearchForm
  >,
) => {
  return useMutation(aboutYourResearchMutationOptions(options));
};

//? Protocol Form Readiness

export type IProtocolFromReadinessQuery =
  GeneralQueryOptionsWithID<AllReadiness>;

export const protocolFromReadinessQuery = (
  id: ID,
  options?: IProtocolFromReadinessQuery,
) =>
  queryOptions({
    ...options,
    enabled: !!id,
    queryKey: ['protocols-readiness', id],
    queryFn: () =>
      cax()
        .get(`/protocols/about/${id}/readiness-score/`)
        .then((res: AxiosResponse<IResponse<AllReadiness>>) => res.data)
        .catch((err: AxiosError<IResponse<AllReadiness>>) => {
          throw err.response?.data;
        }),
  });

export const useProtocolFormReadinessQuery = (
  id: ID,
  options?: IProtocolFromReadinessQuery,
) => {
  return useQuery(protocolFromReadinessQuery(id, options));
};
export const researchAndContactInfoMutationOptions = (
  options?: UseMutationOptions<
    IResponse<TResearchTeamAndContactForm>,
    IResponse<TResearchTeamAndContactForm>,
    TResearchTeamAndContactForm
  >,
): UseMutationOptions<
  IResponse<TResearchTeamAndContactForm>,
  IResponse<TResearchTeamAndContactForm>,
  TResearchTeamAndContactForm
> => {
  return {
    ...options,
    mutationKey: [PROTOCOL_FORM_ROUTE_STEPS.RESEARCH_TEAM_AND_CONTACT_INFO],
    mutationFn: (data: TResearchTeamAndContactForm) =>
      cax()
        ?.post(
          `/protocols/${PROTOCOL_FORM_ROUTE_STEPS.RESEARCH_TEAM_AND_CONTACT_INFO}/`,
          data,
        )
        .then(
          (res: AxiosResponse<IResponse<TResearchTeamAndContactForm>>) =>
            res.data,
        )
        .catch((err: AxiosError<IResponse<TResearchTeamAndContactForm>>) => {
          throw err.response?.data;
        }),
  };
};

export const useResearchAndContactInfoMutation = (
  options?: UseMutationOptions<
    IResponse<TResearchTeamAndContactForm>,
    IResponse<TResearchTeamAndContactForm>,
    TResearchTeamAndContactForm
  >,
) => {
  return useMutation(researchAndContactInfoMutationOptions(options));
};

// Methodology
export const methodologyQueryOptions = (
  id: ID | undefined,
  options?: GeneralQueryOptionsWithID<IMethodology>,
) =>
  queryOptions({
    queryKey: ['protocols', PROTOCOL_FORM_ROUTE_STEPS.METHODOLOGY],
    queryFn: () =>
      cax()
        .get(`/protocols/methodology/${id}/`)
        .then((res: AxiosResponse<IResponse<IMethodology>>) => res.data)
        .catch((err: AxiosError<IResponse<IMethodology>>) => {
          throw err.response?.data;
        }),
    ...options,
  });

export const useMethodologyQuery = (
  id: ID | undefined,
  options?: GeneralQueryOptionsWithID<IMethodology>,
) => {
  return useQuery(methodologyQueryOptions(id, options));
};

export const methodologyMutationOptions = (
  options?: UseMutationOptions<
    IResponse<IMethodology>,
    IResponse<IMethodology>,
    TMethodologyForm
  >,
): UseMutationOptions<
  IResponse<IMethodology>,
  IResponse<IMethodology>,
  TMethodologyForm
> => {
  return {
    ...options,
    mutationKey: [PROTOCOL_FORM_ROUTE_STEPS.METHODOLOGY],
    mutationFn: (data: TMethodologyForm) =>
      cax()
        ?.[data.id ? 'patch' : 'post']?.(
          `/protocols/methodology/${data.id ? data.id + '/' : ''}`,
          data,
        )
        .then((res: AxiosResponse<IResponse<IMethodology>>) => res.data)
        .catch((err: AxiosError<IResponse<IMethodology>>) => {
          throw err.response?.data;
        }),
    onSuccess: (data) => {
      queryClient
        .ensureQueryData({
          queryKey: protocolQueryOptions(String(data?.data?.id)).queryKey,
          queryFn: protocolQueryOptions(String(data?.data?.id)).queryFn,
        })
        .then(() => {
          queryClient.setQueryData(
            protocolQueryOptions(String(data?.data?.id)).queryKey,
            (oldData) => {
              return produce(oldData, (draft) => {
                if (draft?.data) {
                  draft.data.methodology = data.data;
                }
              });
            },
          );
        });
    },
  };
};
export const useMethodologyMutation = (
  options?: UseMutationOptions<
    IResponse<IMethodology>,
    IResponse<IMethodology>,
    TMethodologyForm
  >,
) => {
  return useMutation(methodologyMutationOptions(options));
};

//ethics and risk assessment
export const ethicsAndRiskAssessmentQueryOptions = (
  id: ID | undefined,
  options?: GeneralQueryOptionsWithID<IEthicsAndRiskAssessment>,
) =>
  queryOptions({
    queryKey: ['protocols', 'ethics'],
    queryFn: () =>
      cax()
        .get(`/protocols/ethic/${id}/`)
        .then(
          (res: AxiosResponse<IResponse<IEthicsAndRiskAssessment>>) => res.data,
        )
        .catch((err: AxiosError<IResponse<IEthicsAndRiskAssessment>>) => {
          throw err.response?.data;
        }),
    enabled: !!id,
    ...options,
  });

export const useEthicsAndAssessmentQuery = (
  id: ID | undefined,
  options?: GeneralQueryOptionsWithID<IEthicsAndRiskAssessment>,
) => {
  return useQuery(ethicsAndRiskAssessmentQueryOptions(id, options));
};

export const ethicsAndRiskAssessmentMutationOptions = (
  options?: UseMutationOptions<
    IResponse<IEthicsAndRiskAssessment>,
    IResponse<IEthicsAndRiskAssessment>,
    TEthicsAndRiskAssesmentForm
  >,
): UseMutationOptions<
  IResponse<IEthicsAndRiskAssessment>,
  IResponse<IEthicsAndRiskAssessment>,
  TEthicsAndRiskAssesmentForm
> => {
  return {
    ...options,
    mutationKey: ['ethics'],
    mutationFn: (data: TEthicsAndRiskAssesmentForm) =>
      cax()
        ?.[data.id ? 'patch' : 'post']?.(
          `/protocols/ethic/${data.id ? data.id + '/' : ''}`,
          data,
        )
        .then(
          (res: AxiosResponse<IResponse<IEthicsAndRiskAssessment>>) => res.data,
        )
        .catch((err: AxiosError<IResponse<IEthicsAndRiskAssessment>>) => {
          throw err.response?.data;
        }),
    onSuccess: (data) => {
      queryClient
        .ensureQueryData({
          queryKey: protocolQueryOptions(String(data?.data?.id)).queryKey,
          queryFn: protocolQueryOptions(String(data?.data?.id)).queryFn,
        })
        .then(() => {
          queryClient.setQueryData(
            protocolQueryOptions(String(data?.data?.id)).queryKey,
            // ✅ this is the way
            (oldData) => {
              return produce(oldData, (draft) => {
                if (draft?.data) {
                  draft.data.ethics = data.data;
                }
              });
            },
          );
        });
    },
  };
};

export const useEthicsAndAssessmentMutation = (
  options?: UseMutationOptions<
    IResponse<IEthicsAndRiskAssessment>,
    IResponse<IEthicsAndRiskAssessment>,
    TEthicsAndRiskAssesmentForm
  >,
) => {
  return useMutation(ethicsAndRiskAssessmentMutationOptions(options));
};

// Implementation Plan
export const implementationPlanQueryOptions = (
  id: ID | undefined,
  options?: GeneralQueryOptionsWithID<IImplementaionPlan>,
) =>
  queryOptions({
    queryKey: ['protocols', 'implementation_plan'],
    queryFn: () =>
      cax()
        .get(`/protocols/implementation-plan/${id}/`)
        .then((res: AxiosResponse<IResponse<IImplementaionPlan>>) => res.data)
        .catch((err: AxiosError<IResponse<IImplementaionPlan>>) => {
          throw err.response?.data;
        }),
    ...options,
  });

export const implementationPlanMutationOptions = (
  options?: UseMutationOptions<
    IResponse<IImplementaionPlan>,
    IResponse<IImplementaionPlan>,
    TImplementationPlanForm
  >,
): UseMutationOptions<
  IResponse<IImplementaionPlan>,
  IResponse<IImplementaionPlan>,
  TImplementationPlanForm
> => {
  return {
    ...options,
    mutationKey: ['implementation_plan'],
    mutationFn: (data: TImplementationPlanForm) =>
      cax()
        ?.[data.id ? 'patch' : 'post']?.(
          `/protocols/implementation-plan/${data.id ? data.id + '/' : ''}`,
          data,
        )
        .then((res: AxiosResponse<IResponse<IImplementaionPlan>>) => res.data)
        .catch((err: AxiosError<IResponse<IImplementaionPlan>>) => {
          throw err.response?.data;
        }),
    onSuccess: (data) => {
      queryClient.setQueryData(
        protocolQueryOptions(String(data?.data?.id)).queryKey,
        (oldData) => {
          return produce(oldData, (draft) => {
            if (draft?.data) {
              draft.data.implementation_plan = data?.data;
            }
          });
        },
      );
    },
  };
};
export const useImplementationPlanMutation = (
  options?: UseMutationOptions<
    IResponse<IImplementaionPlan>,
    IResponse<IImplementaionPlan>,
    TImplementationPlanForm
  >,
) => {
  return useMutation(implementationPlanMutationOptions(options));
};

// sponsor and budget
export const sponsorAndBudgetQueryOptions = (
  id: ID | undefined,
  options?: GeneralQueryOptionsWithID<ISponsorAndBudget>,
) =>
  queryOptions({
    queryKey: ['protocols', 'sponsorship_budget'],
    queryFn: () =>
      cax()
        .get(`/protocols/sponsor/${id}/`)
        .then((res: AxiosResponse<IResponse<ISponsorAndBudget>>) => res.data)
        .catch((err: AxiosError<IResponse<ISponsorAndBudget>>) => {
          throw err.response?.data;
        }),
    ...options,
  });

// account protocol detail (for protocol fees detail page)
export const accountProtocolDetailQueryOptions = (
  id: ID | undefined,
  options?: GeneralQueryOptionsWithID<IProtocolFeeItem & ISponsorAndBudget>,
) =>
  queryOptions({
    queryKey: ['protocols', 'account-protocol-detail', id],
    queryFn: () =>
      cax()
        .get(`/protocols/about/${id}/account-protocol-detail/`)
        .then(
          (
            res: AxiosResponse<IResponse<IProtocolFeeItem & ISponsorAndBudget>>,
          ) => res.data,
        )
        .catch(
          (
            err: AxiosError<IResponse<IProtocolFeeItem & ISponsorAndBudget>>,
          ) => {
            throw err.response?.data;
          },
        ),
    ...options,
    enabled: !!id,
    staleTime: Infinity,
  });

export const useAccountProtocolDetailQuery = (
  id: ID | undefined,
  options?: GeneralQueryOptionsWithID<IProtocolFeeItem & ISponsorAndBudget>,
) => {
  return useQuery(accountProtocolDetailQueryOptions(id, options));
};

export const sponsorAndBudgetMutationOptions = (
  form: UseFormReturnType<IProtocolForm>,
  options?: UseMutationOptions<
    IResponse<ISponsorAndBudget>,
    IResponse<ISponsorAndBudget>,
    TSponsorAndBudgetForm
  >,
): UseMutationOptions<
  IResponse<ISponsorAndBudget>,
  IResponse<ISponsorAndBudget>,
  TSponsorAndBudgetForm
> => {
  return {
    ...options,
    mutationKey: ['sponsorship_budget'],
    mutationFn: (data: TSponsorAndBudgetForm) =>
      cax()
        ?.[data.id ? 'patch' : 'post']?.(
          `/protocols/sponsor/form/${data.id ? data.id + '/' : ''}`,
          data,
        )
        .then((res: AxiosResponse<IResponse<ISponsorAndBudget>>) => res.data)
        .catch((err: AxiosError<IResponse<ISponsorAndBudget>>) => {
          throw err.response?.data;
        }),
    onSuccess(data) {
      const sortedSponsors = deepCopy(data.data.sponsors).sort((a, b) =>
        (a.type === 'primary') === (b.type === 'primary')
          ? 0
          : a.type === 'primary'
            ? -1
            : 1,
      );
      form.setFieldValue('sponsorship_budget.sponsors', sortedSponsors);
    },
    onError(e) {
      if (Array.isArray(e?.error?.sponsors) && e?.error?.sponsors?.length > 0) {
        (
          e?.error?.sponsors as unknown as ISponsorAndBudget['sponsors']
        )?.forEach((s, index) => {
          if (s?.name?.[0]) {
            form.setFieldError(
              `sponsorship_budget.sponsors.${index}.name`,
              s.name[0],
            );
          }
        });
      }
    },
  };
};
export const useSponsorAndBudgetMutation = (
  options?: UseMutationOptions<
    IResponse<ISponsorAndBudget>,
    IResponse<ISponsorAndBudget>,
    TSponsorAndBudgetForm
  >,
) => {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();

  return useMutation(sponsorAndBudgetMutationOptions(form, options));
};

//? Supporting Documents
export const supportingDocumentMutationOptions = (
  options?: UseMutationOptions<
    IResponse<TSupportingDocumentForm>,
    IResponse<TSupportingDocumentForm>,
    TSupportingDocumentForm
  >,
): UseMutationOptions<
  IResponse<TSupportingDocumentForm>,
  IResponse<TSupportingDocumentForm>,
  TSupportingDocumentForm
> => {
  return {
    mutationKey: ['supportingDocuments'],
    mutationFn: (data: TSupportingDocumentForm) =>
      cax()
        .post('/protocols/supplementary-documents/form/', data)
        .then(
          (res: AxiosResponse<IResponse<TSupportingDocumentForm>>) => res.data,
        )
        .catch((err: AxiosError<IResponse<TSupportingDocumentForm>>) => {
          throw err.response?.data;
        }),
    ...options,
  };
};

export const useSupportingDocumentMutation = (
  options?: UseMutationOptions<
    IResponse<TSupportingDocumentForm>,
    IResponse<TSupportingDocumentForm>,
    TSupportingDocumentForm
  >,
) => {
  return useMutation(supportingDocumentMutationOptions(options));
};

// Protocol Routing
export const protocolRoutingOptions = (
  options?: UseMutationOptions<
    IResponse<IProtocolRouting>,
    IResponse<IProtocolRouting>,
    IProtocolRouting
  >,
): UseMutationOptions<
  IResponse<IProtocolRouting>,
  IResponse<IProtocolRouting>,
  IProtocolRouting
> => {
  return {
    mutationKey: ['protocolRoutingSummary'],
    mutationFn: (data: IProtocolRouting) =>
      cax()
        .post('/protocols/routing/', data)
        .then((res: AxiosResponse<IResponse<IProtocolRouting>>) => res.data)
        .catch((err: AxiosError<IResponse<IProtocolRouting>>) => {
          throw err.response?.data;
        }),
    ...options,
  };
};

export const useProtocolRoutingMutation = (
  options?: UseMutationOptions<
    IResponse<IProtocolRouting>,
    IResponse<IProtocolRouting>,
    IProtocolRouting
  >,
) => {
  return useMutation(protocolRoutingOptions(options));
};

export const protocolSubmissionMutationOptions = (
  options?: UseMutationOptions<
    IResponse<IAboutYourResearch>,
    IResponse<IAboutYourResearch>,
    Partial<TAboutYourResearchForm> & { overall_comment?: string }
  >,
): UseMutationOptions<
  IResponse<IAboutYourResearch>,
  IResponse<IAboutYourResearch>,
  Partial<TAboutYourResearchForm> & { overall_comment?: string }
> => {
  return {
    ...options,
    mutationKey: [PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH],
    mutationFn: (
      data: Partial<TAboutYourResearchForm> & { overall_comment?: string },
    ) =>
      cax()
        ?.post(
          `/protocols/${PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH}/${data.id}/submit/`,
          data,
        )
        .then((res: AxiosResponse<IResponse<IAboutYourResearch>>) => res.data)
        .catch((err: AxiosError<IResponse<IAboutYourResearch>>) => {
          throw err.response?.data;
        }),
    onSuccess: (data) => {
      queryClient
        .ensureQueryData({
          queryKey: protocolQueryOptions(String(data?.data?.id)).queryKey,
          queryFn: protocolQueryOptions(String(data?.data?.id)).queryFn,
        })
        .then(() => {
          queryClient.refetchQueries({
            queryKey: protocolQueryOptions(String(data?.data?.id)).queryKey,
          });
        });
      queryClient.refetchQueries(protocolReViewQueryOptions(data?.data?.id));
    },
  };
};

export const useProtocolSubmissionMutation = (
  options?: UseMutationOptions<
    IResponse<IAboutYourResearch>,
    IResponse<IAboutYourResearch>,
    Partial<TAboutYourResearchForm> & { overall_comment?: string }
  >,
) => {
  return useMutation(protocolSubmissionMutationOptions(options));
};

//Protocol Resubmission Hooks
export const reSubmissionSubmissionMutationOptions = (
  id: ID,
  options?: UseMutationOptions<
    IResponse<IOverallComment>,
    IResponse<IOverallComment>,
    IOverallComment
  >,
): UseMutationOptions<
  IResponse<IOverallComment>,
  IResponse<IOverallComment>,
  IOverallComment
> => {
  return {
    ...options,
    mutationKey: ['protocolResubmission', id],
    mutationFn: (data: IOverallComment) =>
      cax()
        ?.post(
          `/protocols/${PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH}/${id}/resubmit/`,
          data,
        )
        .then((res: AxiosResponse<IResponse<IOverallComment>>) => res.data)
        .catch((err: AxiosError<IResponse<IOverallComment>>) => {
          throw err.response?.data;
        }),
    onSuccess: () => {
      queryClient.refetchQueries({
        queryKey: protocolReViewQueryOptions(id).queryKey,
      });
    },
  };
};

export const useProtocolResubmissionMutation = (
  id: ID,
  options?: UseMutationOptions<
    IResponse<IOverallComment>,
    IResponse<IOverallComment>,
    IOverallComment
  >,
) => {
  return useMutation(reSubmissionSubmissionMutationOptions(id, options));
};

// PROTOCOL REVIEW HOOKS

export function protocolReViewQueryOptions(
  id: ID,
  options?: Partial<UseQueryOptions<IResponse<IGrandProtocol>>>,
) {
  return queryOptions({
    queryKey: [`dwarf-protocol-object`, id],
    queryFn: () =>
      cax()
        .get(`/protocols/about/${id}/dwarf-protocol-object/`)
        .then((res: AxiosResponse<IResponse<IGrandProtocol>>) => res.data)
        .catch((err: AxiosError<IResponse<IGrandProtocol>>) => {
          throw err.response?.data as IResponse<IGrandProtocol>;
        }),
    retry: false,
    enabled: !!id,
    staleTime: Infinity,
    ...options,
  });
}

export default function useProtocolReview(options: {
  protocolId: ID;
  options?: Omit<
    Partial<UseQueryOptions<IResponse<IGrandProtocol>>>,
    'enabled'
  > & { enabled?: boolean };
}): [IGrandProtocol, UseQueryResult<IResponse<IGrandProtocol>>] {
  const queryResult = useQuery(
    protocolReViewQueryOptions(options?.protocolId, {
      ...options?.options,
      enabled: !!options?.protocolId && (options?.options?.enabled ?? true),
    }),
  );

  return [queryResult?.data?.data as IGrandProtocol, queryResult];
}
