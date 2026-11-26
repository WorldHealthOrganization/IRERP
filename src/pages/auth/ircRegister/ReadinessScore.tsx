import { IResponse } from '@/interface/api.interface';
import { RootState } from '@/redux/store';
import { IRCReadinessScore } from '@/validations/irc.validation';
import ReadinessScoreComponent, {
  AllReadiness,
} from '@components/ReadinessScore';
import useFetch from '@hooks/useFetch';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

export default function ReadinessScore() {
  const { step, type } = useParams();
  const irc = useSelector((state: RootState) => state.irc.myIrc);
  const readinessScore = useFetch<'get', IResponse<IRCReadinessScore>>(
    `/irc/${irc?.id}/readiness-score/`,
    'get',
    {
      enabled: !!irc?.id,
      // enabled: false,
      initialData: {
        data: {
          // @ts-expect-error fix later
          institutional_profile: {
            is_complete: false,
            errors: [],
          },
          irc_details: {
            is_complete: false,
            errors: [],
          },
          researcher_profile: {
            is_complete: false,
            errors: [],
          },
          membership: {
            is_complete: false,
            errors: [],
          },
          supporting_documents: {
            is_complete: false,
            errors: [],
          },
          score: 0,
        },
      },
      staleTime: 5000,
    },
  );

  useEffect(() => {
    if (step && irc?.id) {
      readinessScore.refetch();
    }
  }, [step]);

  const getPageRoute = (pageName: string) => {
    switch (pageName) {
      case 'institutional_profile':
        return `/irc/${type}/institutional-profile`;
      case `irc_details`:
        return `/irc/${type}/irc-details`;
      case `researcher_profile`:
        return `/irc/${type}/research-profile`;
      case `membership`:
        return `/irc/${type}/irc-membership`;
      case `supporting_documents`:
        return `/irc/${type}/supporting-documents`;
      default:
        return `/irc/${type}/institutional-profile`;
    }
  };

  const readiness: AllReadiness = Object.fromEntries(
    Object.keys(
      (readinessScore?.data as IResponse<IRCReadinessScore>)?.data || {},
      // @ts-expect-error fix later
    ).map((key: keyof IRCReadinessScore) => {
      if (key === 'score') {
        return [
          key,
          (readinessScore?.data as IResponse<IRCReadinessScore>)?.data?.[key],
        ];
      }
      return [
        key,
        {
          ...(readinessScore?.data as IResponse<IRCReadinessScore>)?.data?.[
            key
          ],
          page: getPageRoute(key),
        },
      ];
    }),
  );

  return <ReadinessScoreComponent readiness={readiness} type="irc" />;
}
