import { MeetingStatus } from '../types/meetingStatusTypes';

export const getBadgeColorStatus = (status: MeetingStatus) => {
  switch (status) {
    case 'scheduled':
      return 'blue.9';
    case 'completed':
      return 'green.9';
    case 'draft':
      return 'orange.9';
    default:
      return 'gray.9';
  }
};

export const getBadgeBgColorStatus = (status: MeetingStatus) => {
  switch (status) {
    case 'scheduled':
      return 'blue.1';
    case 'completed':
      return 'green.1';
    case 'draft':
      return 'orange.1';
    default:
      return 'gray.1';
  }
};
