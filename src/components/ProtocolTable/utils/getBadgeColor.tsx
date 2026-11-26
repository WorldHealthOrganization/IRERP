import {
  ProtocolTableBadgeStatus,
  ProtocolTableStage,
} from '../types/protocolStatusTypes';

export function getBadgeColor(status: ProtocolTableBadgeStatus) {
  switch (status) {
    case 'under_review':
      return 'purple.9';
    case 'pending_initial_screening':
      return 'blue.9';
    default:
      return 'gray.9';
  }
}

export function getBadgeBgColor(status: ProtocolTableBadgeStatus) {
  switch (status) {
    case 'under_review':
      return 'purple.2';
    case 'pending_initial_screening':
      return 'blue.2';
    default:
      return 'gray.2';
  }
}

export function getStageBadgeColor(status: ProtocolTableStage) {
  switch (status) {
    case 'initial_submission':
      return 'purple.9';
    case 'pending_resubmission':
      return 'green.9';
    case 'under_chairman_review':
      return 'blue.9';
    default:
      return 'gray.9';
  }
}

export function getStageBadgeBgColor(status: ProtocolTableStage) {
  switch (status) {
    case 'initial_submission':
      return 'purple.2';
    case 'pending_resubmission':
      return 'green.2';
    case 'under_chairman_review':
      return 'blue.2';
    default:
      return 'gray.2';
  }
}
