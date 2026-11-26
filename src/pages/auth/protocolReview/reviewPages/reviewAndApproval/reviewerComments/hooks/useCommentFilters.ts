import { IProtocolComment } from '@/interface/protocol.interface';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ALL_COMMENTERS,
  ALL_SECTIONS,
  COMMENT_STATUS_PARAM,
  COMMENT_STATUSES,
  COMMENTER_PARAM,
} from '../constants';
import { IPerson, TCommentStatus } from '../types';
import {
  asStatus,
  countComments,
  filterByCommenter,
  filterByStatus,
  tabRank,
} from '../utils/commenters.utils';

interface IUseCommentFiltersProps {
  comments: IProtocolComment[];
  personByKey: Map<string, IPerson>;
  isSecretaryRole: boolean;
}

export default function useCommentFilters({
  comments,
  personByKey,
  isSecretaryRole,
}: IUseCommentFiltersProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [section, setSection] = useState(ALL_SECTIONS);

  const setParam = (name: string, value: string, empty: string) =>
    setSearchParams(
      (params) => {
        if (value === empty) params.delete(name);
        else params.set(name, value);
        return params;
      },
      { replace: true },
    );

  const requested = searchParams.get(COMMENTER_PARAM) ?? ALL_COMMENTERS;
  const commenter = personByKey.has(requested) ? requested : ALL_COMMENTERS;
  const byPerson = filterByCommenter(comments, commenter);

  const statusCounts = Object.fromEntries(
    COMMENT_STATUSES.map((value) => [
      value,
      countComments(filterByStatus(byPerson, value)),
    ]),
  ) as Record<TCommentStatus, number>;
  // The secretariat opens on the comments the researcher has to address
  const defaultStatus: TCommentStatus =
    isSecretaryRole && countComments(filterByStatus(comments, 'to_send')) > 0
      ? 'to_send'
      : 'all';
  const statusParam = searchParams.get(COMMENT_STATUS_PARAM);
  const status: TCommentStatus = !isSecretaryRole
    ? 'all'
    : statusParam
      ? asStatus(statusParam)
      : defaultStatus;

  const filtered = filterByStatus(byPerson, status).sort(
    (a, b) => tabRank(a.tab) - tabRank(b.tab),
  );
  const visibleSection = filtered.some((g) => g.tab === section)
    ? section
    : ALL_SECTIONS;
  const visible =
    visibleSection === ALL_SECTIONS
      ? filtered
      : filtered.filter((g) => g.tab === visibleSection);

  return {
    commenter,
    setCommenter: (value: string) =>
      setParam(COMMENTER_PARAM, value, ALL_COMMENTERS),
    status,
    setStatus: (value: string) =>
      setParam(COMMENT_STATUS_PARAM, value, defaultStatus),
    statusCounts,
    section: visibleSection,
    setSection,
    filtered,
    visible,
  };
}
