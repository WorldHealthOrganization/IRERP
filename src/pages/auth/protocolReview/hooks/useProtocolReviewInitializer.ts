import {
  IGrandProtocol,
  IGrandProtocolFormFields,
} from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import { initialProtocolState } from '@/redux/initialStates';
import {
  resetProtocolView,
  setProtocolView,
  updateProtocolViewLoading,
} from '@/redux/slices/protocol.slice';
import { updateReduxFormField } from '@components/Form/utils/reduxFormField.utils';
import { getResearchTeamValues } from '@pages/auth/protocols/utils/researchTeams.utils';
import { deepCopy } from '@utils/objectUtils';
import { produce } from 'immer';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import {
  shouldFetchPreviousProtocol,
  usePreviousProtocol,
} from './usePreviousProtocol';

function isArrayOfObjects(value: Array<unknown>) {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === 'object' && item !== null && !Array.isArray(item),
    )
  );
}

function transformProtocolData(data: IGrandProtocol) {
  return produce(deepCopy(data), (draft) => {
    draft.about = data?.about;
    // procedure coding
    if (
      Array.isArray(draft.about.procedure_coding) &&
      draft.about.procedure_coding.length === 0
    ) {
      draft.about.procedure_coding = ['Not Applicable'];
    }
    if (
      Array.isArray(draft.about.health_conditions) &&
      draft.about.health_conditions.length === 0
    ) {
      draft.about.health_conditions = ['Not Applicable'];
    }

    draft.research_team = getResearchTeamValues(data?.research_team, {
      protocol: data?.about?.id,
      type: 'view',
    }) as unknown as IGrandProtocol['research_team'];
    draft.methodology = data?.methodology;
    draft.implementation_plan = {
      ...data?.implementation_plan,
      countries_name: isArrayOfObjects(
        data?.implementation_plan?.countries_name as unknown as Array<unknown>,
      )
        ? (
            data?.implementation_plan?.countries_name as Array<{
              name?: string;
            }>
          )?.map((c) => c?.name ?? '')
        : data?.implementation_plan?.countries_name,
      provinces_name: isArrayOfObjects(
        data?.implementation_plan?.provinces_name as unknown as Array<unknown>,
      )
        ? (
            data?.implementation_plan?.provinces_name as Array<{
              name?: string;
            }>
          )?.map((c) => c?.name ?? '')
        : data?.implementation_plan?.provinces_name,
    };
    draft.sponsorship_budget = {
      ...data?.sponsorship_budget,
      sponsors: data?.sponsorship_budget?.sponsors?.map((s) => ({
        ...s,
        sponser_file_not_applicable__value: s.sponsor_file_not_applicable
          ? 'Applicable'
          : 'Not Applicable',
      })),
    };
    draft.supporting_documents = data?.supporting_documents;
    draft.routing = data?.routing;
    draft.payment = data?.payment;
    draft.ethics = {
      ...data.ethics,
      type_of_consents__value: (
        data.ethics?.type_of_consents as { id: ID; value: string }[]
      )?.map((t) => t?.value),
      consent_obtainers__value: (
        data.ethics?.consent_obtainers as { id: ID; value: string }[]
      )?.map((t) => t?.value),
      language_of_consent__value: (
        data?.ethics?.language_of_consent as { id: ID; value: string }[]
      )?.map((t) => t?.value),
      risk_applies_to__value: (
        data?.ethics?.risk_applies_to as { id: ID; value: string }[]
      )?.map((t) => t?.value),
      participant_risk_level__value: (
        data?.ethics?.participant_risk_level as { id: ID; value: string }
      )?.value,
      compensation_plan_not_applicable__value: data?.ethics
        ?.compensation_plan_not_applicable
        ? 'Applicable'
        : 'Not Applicable',
      participant_category__value: (
        (data?.ethics?.participant_category as unknown as {
          id: ID;
          value: string;
        }[]) || []
      )?.some((pc) => String(pc.value).toLowerCase() === 'other')
        ? [data?.ethics?.other_participant_category]
        : (
            data?.ethics?.participant_category as unknown as {
              id: ID;
              value: string;
            }[]
          )?.map((t) => t?.value),
    };
  });
}

export default function useProtocolReviewInitializer({ id }: { id: ID }) {
  const dispatch = useDispatch();

  const [protocolData, { isLoading }] = useProtocolReview({
    protocolId: id as ID,
  });

  const [prevProtocolData, { isLoading: isPrevProtocolLoading }] =
    usePreviousProtocol({
      id: id as ID,
      queryOptions: {
        enabled: id
          ? shouldFetchPreviousProtocol({
              stage: protocolData?.summary?.stage,
              is_amendment: protocolData?.summary?.is_amendment,
            })
          : false,
      },
    });

  useEffect(() => {
    dispatch(resetProtocolView());
    // return () => {
    //   dispatch(resetProtocolView());
    // };
  }, [id, dispatch]);

  useEffect(() => {
    dispatch(updateProtocolViewLoading(isLoading || isPrevProtocolLoading));
  }, [isLoading, isPrevProtocolLoading]);

  useEffect(() => {
    if (!isLoading && protocolData) {
      const protocolUpdatedData = updateReduxFormField<IGrandProtocol>(
        transformProtocolData(protocolData),
        deepCopy<IGrandProtocolFormFields>(initialProtocolState.form),
        'value',
      );
      const withHistory = prevProtocolData?.history
        ? updateReduxFormField<IGrandProtocol>(
            transformProtocolData(prevProtocolData.history),
            protocolUpdatedData,
            'oldValue',
          )
        : protocolUpdatedData;
      dispatch(setProtocolView(withHistory));
    }
  }, [protocolData, isLoading, prevProtocolData, isPrevProtocolLoading]);
}
