import {
  PROTOCOL_REVIEW_STATUS,
  PROTOCOL_REVIEWER_STATUS,
} from '@/constants/protocols';
import { IProtocolReviewer } from '@/interface/protocol.interface';
import { isPastDate } from '@utils/date.utils';

export type TReviewerState =
  'invited' | 'reviewing' | 'overdue' | 'completed' | 'declined' | 'removed';

export function getReviewerState(data: IProtocolReviewer): TReviewerState {
  if (data.reviewer_status === PROTOCOL_REVIEWER_STATUS.DECLINED) {
    return 'declined';
  }
  if (
    [
      PROTOCOL_REVIEWER_STATUS.INACTIVE,
      PROTOCOL_REVIEWER_STATUS.UNASSIGNED,
    ].includes(data.reviewer_status)
  ) {
    return 'removed';
  }
  if (data.reviewer_status === PROTOCOL_REVIEWER_STATUS.INVITED) {
    return 'invited';
  }
  if (data.status === PROTOCOL_REVIEW_STATUS.COMPLETED) return 'completed';
  if (isPastDate(data.deadline)) {
    return 'overdue';
  }
  return 'reviewing';
}
