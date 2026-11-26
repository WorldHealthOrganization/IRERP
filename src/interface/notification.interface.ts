export interface INotificationEvent {
  /** One or more notification keys, comma-separated */
  value: string;
  label: string;
  count: number;
  unread_count: number;
}

export interface INotificationCategory {
  value: string;
  label: string;
  count: number;
  unread_count: number;
  events?: INotificationEvent[];
}

export interface INotificationFilters {
  category?: string;
  notification_type?: string;
  is_read?: string;
  irc?: string;
  date_from?: string;
  date_to?: string;
  search?: string;
}
