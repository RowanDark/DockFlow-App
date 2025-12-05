export interface Dock {
  id: string;
  name: string;
  color: string; // Tailwind color class or hex
  type: string;
}

export interface Booking {
  id: string;
  dockId: string;
  title: string;
  company: string;
  startTime: string; // ISO String
  endTime: string; // ISO String
  notes?: string;
  status: 'Scheduled' | 'Arrived' | 'Completed' | 'Cancelled';
}

export interface AppSettings {
  startHour: number;
  endHour: number;
  defaultView: 'day' | 'week' | 'month';
  alertThresholdMinutes: number;
  showCurrentTimeLine: boolean;
  dockTypes: string[];
}

export interface TimeSlot {
  date: Date;
  label: string;
  isHourMark: boolean;
}

export interface AIProposedBooking {
  dockId: string;
  company: string;
  dateStr: string;
  startHour: number;
  durationHours: number;
  notes: string;
}