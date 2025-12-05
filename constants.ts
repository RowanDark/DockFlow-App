import { Dock, Booking, AppSettings } from './types';
import addDays from 'date-fns/addDays';
import setHours from 'date-fns/setHours';
import startOfWeek from 'date-fns/startOfWeek';

export const DEFAULT_DOCKS: Dock[] = [
  { id: 'dock-1', name: 'Dock 1 (North)', color: 'bg-blue-200 border-blue-400 text-blue-900', type: 'General' },
  { id: 'dock-2', name: 'Dock 2 (North)', color: 'bg-indigo-200 border-indigo-400 text-indigo-900', type: 'General' },
  { id: 'dock-3', name: 'Dock 3 (Cold)', color: 'bg-cyan-200 border-cyan-400 text-cyan-900', type: 'Refrigerated' },
  { id: 'dock-4', name: 'Dock 4 (Hazmat)', color: 'bg-orange-200 border-orange-400 text-orange-900', type: 'Hazmat' },
];

export const DEFAULT_SETTINGS: AppSettings = {
  startHour: 6,
  endHour: 18,
  defaultView: 'day',
  alertThresholdMinutes: 15,
  showCurrentTimeLine: true,
  dockTypes: ['General', 'Refrigerated', 'Hazmat']
};

// Helper to generate a date relative to this week
const getRelativeDate = (dayOffset: number, hour: number) => {
  const start = startOfWeek(new Date(), { weekStartsOn: 1 }); // Monday
  const d = addDays(start, dayOffset);
  return setHours(d, hour).toISOString();
};

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'b1',
    dockId: 'dock-1',
    title: 'Electronics Supply',
    company: 'TechTrans',
    startTime: getRelativeDate(0, 9), // Monday 9am
    endTime: getRelativeDate(0, 11),
    status: 'Completed',
    notes: 'Fragile handling required'
  },
  {
    id: 'b2',
    dockId: 'dock-2',
    title: 'Weekly Restock',
    company: 'Global Logistics',
    startTime: getRelativeDate(0, 14), // Monday 2pm
    endTime: getRelativeDate(0, 16),
    status: 'Scheduled',
    notes: 'Pallet jack needed'
  },
  {
    id: 'b3',
    dockId: 'dock-3',
    title: 'Frozen Goods',
    company: 'CoolLine',
    startTime: getRelativeDate(1, 8), // Tuesday 8am
    endTime: getRelativeDate(1, 12),
    status: 'Scheduled',
    notes: 'Keep temperature below -18C'
  }
];