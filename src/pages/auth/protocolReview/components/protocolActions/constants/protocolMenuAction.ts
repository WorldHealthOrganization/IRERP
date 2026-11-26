export const PROTOCOL_MODALS_ACTION = {
  withdraw: {
    title: 'Withdrawal before Approval',
    description:
      'This action is irreversible. Once withdrawn, this protocol will not be available for further review.',
    warning: 'This cannot be undone.',
    buttonLabel: 'Withdraw Protocol',
    apiEndpoint: '/protocols/withdraw',
    reasonLabel: 'Reason for Withdrawing the Protocol',
  },
  suspend: {
    title: 'Suspend Protocol',
    description: 'Temporarily pause the protocol until further notice.',
    warning: 'Suspension may affect related workflows.',
    buttonLabel: 'Suspend Protocol',
    apiEndpoint: '/protocols/suspend',
    reasonLabel: 'Reason for Suspension',
  },
  terminate: {
    title: 'Terminate Protocol',
    description: 'Completely terminate this protocol and related records.',
    warning: 'This action is final and cannot be undone.',
    buttonLabel: 'Terminate Protocol',
    apiEndpoint: '/protocols/terminate',
    reasonLabel: 'Reason for Termination',
  },
};

export type ProtocolActionType = keyof typeof PROTOCOL_MODALS_ACTION;
