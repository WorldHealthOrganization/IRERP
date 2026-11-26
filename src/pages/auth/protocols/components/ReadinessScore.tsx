import { PROTOCOL_FORM_SUBMISSION_TYPE } from '@/constants/protocols';
import { IResponse } from '@/interface/api.interface';
import { ProtocolFormParams } from '@/interface/protocol.interface';
import { useProtocolFormReadinessQuery } from '@/queries/protocolQuery';
import { PROTOCOL_SUBMISSION_FORM_ROUTE } from '@/route-names';
import ReadinessScoreComponent, {
  AllReadiness,
} from '@components/ReadinessScore';
import { getRouteSteps } from '@utils/protocol.utils';
import { createRoutePath } from '@utils/route.utils';
import { snakeToKebabCase } from '@utils/stringUtils';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

export default function ProtocolFormsReadinessScore() {
  const { id, type } = useParams<ProtocolFormParams>();
  const readinessScore = useProtocolFormReadinessQuery(id as ID);

  const [, count] = useMemo(
    () =>
      getRouteSteps({
        options: {
          type: 'form',
          hasRoutingSummary: type === PROTOCOL_FORM_SUBMISSION_TYPE.INITIAL,
        },
      }),
    [],
  );

  const readiness: AllReadiness = readinessScore?.data?.data
    ? (Object.fromEntries(
        Object.entries(
          (readinessScore?.data as IResponse<AllReadiness>)?.data,
        ).map(([key, value]) => [
          key,
          typeof value === 'object'
            ? {
                ...(value as AllReadiness),
                page: createRoutePath(
                  {
                    type: type || '',
                    step: snakeToKebabCase(key),
                    id: id as string,
                  },
                  PROTOCOL_SUBMISSION_FORM_ROUTE,
                ),
              }
            : value,
        ]),
      ) as AllReadiness)
    : { score: 0 };

  return (
    <ReadinessScoreComponent
      readiness={readiness}
      totalScore={count}
      type="protocol"
      withMissingFields={true}
    />
  );
}
