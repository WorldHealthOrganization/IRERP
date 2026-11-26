export type AttendenceStatus = {
  guest: number;
  present: boolean;
};

export type MeetingStatus = 'cancelled' | 'completed' | 'scheduled' | 'draft';
