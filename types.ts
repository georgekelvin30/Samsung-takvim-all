
export enum ViewType {
  MONTH = 'ay',
  WEEK = 'hafta',
  DAY = 'gün',
  YEAR = 'yıl'
}

export interface CalendarEvent {
  id: string;
  title: string;
  startDate: string; // ISO string
  endDate: string;   // ISO string
  color: string;
  description?: string;
  isAllDay: boolean;
}

export interface SmartEventResponse {
  title: string;
  startDate: string;
  endDate: string;
  description: string;
}
