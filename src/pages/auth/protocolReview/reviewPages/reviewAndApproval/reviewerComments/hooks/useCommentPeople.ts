import { Comment } from '@/interface/comment.interface';
import {
  IProtocolComment,
  IProtocolReviewer,
} from '@/interface/protocol.interface';
import { getReviewerState } from '../../reviewSummary/components/protocolReviewers/helpers/reviewerState';
import {
  getPastPeople,
  isPastPerson,
} from '../../reviewSummary/components/workflow/PastPeople';
import { ICommentAuthor, IPerson } from '../types';
import {
  commenterKey,
  getCommenters,
  isMasked,
  peopleRoleRank,
  personColor,
  reviewerCommenterKey,
  reviewerRecordRole,
} from '../utils/commenters.utils';
import useCommenterRoleLabel from './useCommenterRoleLabel';

interface IUseCommentPeopleProps {
  comments: IProtocolComment[];
  reviewers: IProtocolReviewer[];
}

export default function useCommentPeople({
  comments,
  reviewers,
}: IUseCommentPeopleProps) {
  const roleLabel = useCommenterRoleLabel();

  const namedReviewers = reviewers.filter((r) => !!r.reviewer_name);
  const reviewerByKey = new Map<string, IProtocolReviewer>(
    namedReviewers
      .filter((r) => !isPastPerson(getReviewerState(r)))
      .map((r) => [reviewerCommenterKey(r.reviewer_name), r]),
  );
  const pastByKey = new Map<string, IProtocolReviewer>();
  getPastPeople(namedReviewers).forEach(({ data }) => {
    const key = reviewerCommenterKey(data.reviewer_name);
    if (!reviewerByKey.has(key) && !pastByKey.has(key)) {
      pastByKey.set(key, data);
    }
  });

  const commenters = getCommenters(comments, roleLabel);
  const withoutComments = [...reviewerByKey.entries(), ...pastByKey.entries()]
    .filter(([key]) => !commenters.some((c) => c.key === key))
    .map(([key, r]) => ({
      key,
      label: r.reviewer_name,
      role: reviewerRecordRole(r.reviewer_role),
      count: 0,
    }));

  const people: IPerson[] = [...commenters, ...withoutComments]
    .sort((a, b) => peopleRoleRank(a.role) - peopleRoleRank(b.role))
    .map((c, index) => {
      const past = pastByKey.get(c.key);
      return {
        key: c.key,
        label: c.label,
        role: roleLabel(c.role),
        color: personColor(index),
        count: c.count,
        past: past ? getReviewerState(past) : undefined,
      };
    });
  const personByKey = new Map(people.map((p) => [p.key, p]));

  const authorOf = (comment: Comment): ICommentAuthor => {
    const person = personByKey.get(commenterKey(comment));
    const role = roleLabel(comment.comment_by);
    if (person) {
      return {
        label: person.label,
        role: person.label === person.role ? undefined : role,
        color: person.color,
      };
    }
    return isMasked(comment)
      ? { label: role, color: 'gray' }
      : { label: comment.created_by_fullname, role, color: 'gray' };
  };

  const reviewerOf = (key: string) =>
    reviewerByKey.get(key) ?? pastByKey.get(key);

  return { people, personByKey, authorOf, reviewerOf };
}
