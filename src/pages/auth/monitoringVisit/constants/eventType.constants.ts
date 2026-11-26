export const EVENT_TYPE_CONFIG = {
  meeting: {
    title: 'Meeting Management',
    description: 'Schedule Full Board Review meetings and manage protocols',
    scheduleButton: 'Schedule Meeting',
    tableTitle: '',
    tableDesc: '',
    noSchedule: {
      title: 'No scheduled meetings',
      desc: 'We will notify you when meeting is scheduled.',
    },
    form: {
      title: 'Full Board Review Meeting',
      desc: 'Create a new meeting for protocols ready for Full Board Review',
    },
    // path: (id: number | string) => `/auth/meeting/${id}/schedule`,
  },
  monitoring: {
    title: 'Monitoring Visit Management',
    description:
      'Schedule Monitoring Visit for proper inspection of ongoing protocols.',
    scheduleButton: 'Schedule Monitoring Visit',
    noSchedule: {
      title: 'No scheduled monitoring visits',
      desc: 'We will notify you when monitoring is scheduled.',
    },
    form: {
      title: 'Monitoring Visit',
      desc: 'Create a new meeting for protocols ready for Full Board Review',
    },

    // path: (id: number | string) => `/auth/monitoring/${id}/schedule`,
  },
} as const;
