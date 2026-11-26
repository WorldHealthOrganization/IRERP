import {
  IGrandProtocol,
  IProtocolForm,
  ISupportingDocuments,
  ProtocolFormParams,
} from '@/interface/protocol.interface';
import {
  protocolQueryOptions,
  useProtocolQuery,
} from '@/queries/protocolQuery';
import {
  selectProtocol,
  updateProtocolFormLoading,
} from '@/redux/slices/protocol.slice';
import { store } from '@/redux/store';
import protocolValdationSchema from '@/validations/protocol/protocol.validation';
import { useFormCommonAttributes } from '@configs/useFormCommonAttributes';
import { useDefaultCurrency } from '@hooks/useDefaultCurrency';
import queryClient from '@libs/queryClient';
import { UseFormReturnType } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { ErrorState } from '@pages/errorElements';
import { QueryStatus } from '@tanstack/react-query';
import { deepCopy } from '@utils/objectUtils';
import { produce } from 'immer';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useParams } from 'react-router-dom';
import protocolFormContext from '../contexts/protocolFormContext';
import useSupportingDocumentFields from '../forms/components/supportingDocuments/hooks/useSupportingDocumentFields';
import { protocolInitialValues } from '../forms/constants';
import { updateToReduxOnChange } from '../utils';
import {
  getAboutYourResearchValues,
  transformAboutYourResearchValues,
} from '../utils/about.utils';
import { getEthicsValues, transformEthicsValues } from '../utils/ethics.utils';
import {
  getImplementationPlanValues,
  transformImplementationPlanValues,
} from '../utils/implementationPlan.utils';
import {
  getMethodologyValues,
  transformMehodologyValues,
} from '../utils/methodology.utils';
import {
  getResearchTeamValues,
  transformResearchTeamsValues,
} from '../utils/researchTeams.utils';
import {
  getProtocolRoutingValues,
  transformProtocolRoutingValues,
} from '../utils/routing.utils';
import {
  getSponsorValues,
  transformSponsorValues,
} from '../utils/sponsor.utils';
import {
  getSupportingDocumentsValues,
  transformSupportingDocumentsValues,
} from '../utils/supportingDocuments.utils';

const { useProtocolForm: useProtocolFormFromContext } = protocolFormContext;

export default function useProtocolForm() {
  const dispatch = useDispatch();
  const { id } = useParams<ProtocolFormParams>();
  const defaultCurrency = useDefaultCurrency();

  const form: UseFormReturnType<IProtocolForm> = useProtocolFormFromContext({
    ...useFormCommonAttributes<IProtocolForm>(),
    initialValues: protocolInitialValues,
    transformValues: (values: IProtocolForm) => {
      return produce(deepCopy(values), (draft) => {
        draft.about = transformAboutYourResearchValues(draft.about);
        draft.methodology = transformMehodologyValues(draft.methodology);
        draft.ethics = transformEthicsValues(draft.ethics);
        draft.research_team = transformResearchTeamsValues(draft.research_team);
        draft.implementation_plan = transformImplementationPlanValues(
          draft.implementation_plan,
        );
        draft.sponsorship_budget = transformSponsorValues(
          draft.sponsorship_budget,
        );
        draft.supporting_documents = transformSupportingDocumentsValues(
          draft.supporting_documents,
        );
        draft.routing = transformProtocolRoutingValues(draft.routing);
      });
    },

    onValuesChange: (values: IProtocolForm) => {
      const currentState = selectProtocol(store.getState());
      updateToReduxOnChange(
        produce(deepCopy(values), () => {}),
        {
          dispatch,
          state: currentState.form,
        },
      );
    },

    validate: zodResolver(protocolValdationSchema),
  });

  const protocolData = useProtocolQuery(id, {
    enabled: !!id,
    retry: false,
  });

  const [supportingDocumentFields, { isLoading: isDocumentsLoading }] =
    useSupportingDocumentFields();

  const initializeProtocolForm = async (
    data: IGrandProtocol | null | undefined,
    status: QueryStatus,
    options: {
      supportingDocuments: {
        supportingDocumentFields: ReturnType<
          typeof useSupportingDocumentFields
        >[0];
      };
    },
  ) => {
    dispatch(updateProtocolFormLoading(true));
    if (!data) form.initialize(protocolInitialValues);
    const initialData: IProtocolForm = produce(
      protocolInitialValues,
      (draft) => {
        if (status === 'success') {
          draft.about = getAboutYourResearchValues(data?.about);
          draft.research_team = getResearchTeamValues(data?.research_team, {
            protocol: data?.about?.id as ID,
          });
          draft.methodology = getMethodologyValues(data?.methodology);
          draft.implementation_plan = getImplementationPlanValues(
            data?.implementation_plan,
          );
          draft.sponsorship_budget = getSponsorValues(
            data?.sponsorship_budget,
            defaultCurrency,
          );
          draft.supporting_documents = getSupportingDocumentsValues(
            data?.supporting_documents,
            options.supportingDocuments
              .supportingDocumentFields as unknown as ISupportingDocuments,
          );
          draft.routing = getProtocolRoutingValues(data?.routing);
          draft.ethics = getEthicsValues(data?.ethics);
        }
      },
    );

    form.setValues(deepCopy(initialData));
    form.resetDirty(deepCopy(initialData));
  };

  useEffect(() => {
    if (protocolData.status === 'error') {
      const messages = Array.isArray(protocolData.error?.error?.detail)
        ? protocolData.error?.error?.detail.join(', ')
        : protocolData.error?.error?.detail;
      const errorMessage =
        messages || 'An error occurred while fetching protocol data.';
      const errorCode = protocolData.error?.code || 500;
      const errorDetails = {
        statusCode: errorCode,
        message: errorMessage,
        isPageError: false,
      };
      throw new ErrorState(errorDetails);
    }
    if (!isDocumentsLoading) {
      initializeProtocolForm(protocolData.data?.data, protocolData.status, {
        supportingDocuments: { supportingDocumentFields },
      }).finally(() => {
        dispatch(updateProtocolFormLoading(false));
      });
    }
  }, [
    protocolData.status,
    protocolData.data?.data,
    protocolData.isLoading,
    isDocumentsLoading,
  ]);

  useEffect(() => {
    queryClient.resetQueries({
      queryKey: protocolQueryOptions(id as ID).queryKey,
    });
  }, []);

  return form;
}
