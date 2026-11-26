import { PROTOCOL_REVIEW_STATUS } from '@/constants/protocols';

export function getReviewStatusStyles(
  status: PROTOCOL_REVIEW_STATUS,
  type: 'badge' | 'status' | 'text' = 'text',
) {
  switch (status) {
    case PROTOCOL_REVIEW_STATUS.IN_PROGRESS:
      if (type === 'badge') {
        return {
          c: 'orange.7',
          bg: 'orange.0',
        };
      }
      if (type === 'status') {
        return {
          c: 'orange.9',
          bg: 'orange.1',
        };
      }
      return {
        c: 'orange.7',
      };
    case PROTOCOL_REVIEW_STATUS.COMPLETED:
      if (type === 'badge') {
        return {
          c: 'green.7',
          bg: 'green.0',
        };
      }
      if (type === 'status') {
        return {
          c: 'green.9',
          bg: 'green.1',
        };
      }
      return {
        c: 'green.7',
      };
    case PROTOCOL_REVIEW_STATUS.ASSIGNED:
      if (type === 'badge') {
        return {
          c: 'blue.7',
          bg: 'blue.0',
        };
      }
      if (type === 'status') {
        return {
          c: 'blue.9',
          bg: 'blue.1',
        };
      }
      return {
        c: 'blue.7',
      };
    default:
      if (type === 'badge') {
        return {
          c: 'gray.9',
          bg: 'gray.0',
        };
      }
      if (type === 'status') {
        return {
          c: 'gray.9',
          bg: 'gray.1',
        };
      }
      return {
        c: 'gray.9',
      };
  }
}
