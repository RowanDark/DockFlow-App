import React, { useState, useMemo, useEffect } from 'react';
import addDays from 'date-fns/addDays';
import startOfWeek from 'date-fns/startOfWeek';
import format from 'date-fns/format';
import isSameDay from 'date-fns/isSameDay';
import parseISO from 'date-fns/parseISO';
import differenceInMinutes from 'date-fns/differenceInMinutes';
import addMinutes from 'date-fns/addMinutes';
import setHours from 'date-fns/setHours';
import setMinutes from 'date-fns/setMinutes';
import getHours from 'date-fns/getHours';
import getMinutes from 'date-fns/getMinutes';
import isBefore from 'date-fns/isBefore';
import isAfter from 'date-fns/isAfter';
import startOfDay from 'date-fns/startOfDay';
import startOfMonth from 'date-fns/startOfMonth';
import endOfMonth from 'date-fns/endOfMonth';
import endOfWeek from 'date-fns/endOfWeek';
import eachDayOfInterval from 'date-fns/eachDayOfInterval';
import addWeeks from 'date-fns/addWeeks';
import subWeeks from 'date-fns/subWeeks';
import addMonths from 'date-fns/addMonths';
import subMonths from 'date-fns/subMonths';
import isSameMonth from 'date-fns/isSameMonth';

import { 
  ChevronLeft, 
  ChevronRight, 
  Truck, 
  Settings,
  Package,
  Calendar,
  Clock,
  Bell,
  LayoutList,
  CalendarDays,
  Grid3X3
} from 'lucide-react';
import { DEFAULT_DOCKS, INITIAL_BOOKINGS, DEFAULT_SETTINGS } from './constants';
import { Booking, Dock, AIProposedBooking, AppSettings } from './types';
import BookingModal from './components/BookingModal';
import SettingsModal from './components/SettingsModal';
import Assistant from './components/Assistant';

type ViewMode = 'day' | 'week' | 'month';

function App() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [docks, setDocks] = useState<Dock[]>(DEFAULT_DOCKS);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [viewMode, setViewMode] = useState<ViewMode>('day');
  
  // Initialize view mode from settings
  useEffect(() => {
    setViewMode(settings.defaultView);
  }, [settings.defaultView]);

  // UI State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Partial<Booking> | undefined>(undefined);
  const [currentTime, setCurrentTime] = useState(new Date());

  // System Clock Sync
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000); // Update every minute
    return () => clearInterval(timer);
  }, []);

  // Drag & Resize State (Horizontal - Day View Only)
  const [dragState, setDragState] = useState<{
    bookingId: string;
    type: 'move' | 'resize';
    initialX: number;
    initialStartTime: number; // Minutes from midnight
    initialDuration: number; // Minutes
    pixelsPerMinute: number;
  } | null>(null);

  // Derived State
  const totalDayMinutes = (settings.endHour - settings.startHour) * 60;
  
  // Check for alerts
  const alerts = useMemo(() => {
    return bookings.filter(b => {
      const start = parseISO(b.startTime);
      const diff = differenceInMinutes(start, currentTime);
      return diff > 0 && diff <= settings.alertThresholdMinutes && !['Completed', 'Cancelled'].includes(b.status);
    });
  }, [bookings, currentTime, settings.alertThresholdMinutes]);

  // Handlers
  const handlePrev = () => {
    if (viewMode === 'day') setCurrentDate(addDays(currentDate, -1));
    else if (viewMode === 'week') setCurrentDate(subWeeks(currentDate, 1));
    else if (viewMode === 'month') setCurrentDate(subMonths(currentDate, 1));
  };

  const handleNext = () => {
    if (viewMode === 'day') setCurrentDate(addDays(currentDate, 1));
    else if (viewMode === 'week') setCurrentDate(addWeeks(currentDate, 1));
    else if (viewMode === 'month') setCurrentDate(addMonths(currentDate, 1));
  };

  const handleToday = () => setCurrentDate(new Date());

  const handleCreateBooking = (dockId?: string, dateOverride?: Date, timeMinutesFromStart?: number) => {
    let start = dateOverride ? new Date(dateOverride) : new Date(currentDate);
    
    if (timeMinutesFromStart !== undefined) {
      // Calculate specific time clicked on grid
      const totalMinutes = settings.startHour * 60 + timeMinutesFromStart;
      start = setMinutes(setHours(start, Math.floor(totalMinutes / 60)), totalMinutes % 60);
    } else {
      // Default to start of day
      start = setHours(start, settings.startHour);
    }

    setEditingBooking({
      startTime: start.toISOString(),
      endTime: addMinutes(start, 60).toISOString(),
      dockId: dockId || docks[0].id,
      company: '',
      title: '',
      notes: ''
    });
    setIsModalOpen(true);
  };

  const handleEditBooking = (booking: Booking, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingBooking(booking);
    setIsModalOpen(true);
  };

  const handleSaveBooking = (bookingData: Partial<Booking>) => {
    if (bookingData.id) {
      setBookings(prev => prev.map(b => b.id === bookingData.id ? { ...b, ...bookingData } as Booking : b));
    } else {
      const newBooking: Booking = {
        ...bookingData,
        id: Math.random().toString(36).substr(2, 9),
        status: 'Scheduled'
      } as Booking;
      setBookings(prev => [...prev, newBooking]);
    }
  };

  const handleDeleteBooking = (id: string) => {
    setBookings(prev => prev.filter(b => b.id !== id));
    setIsModalOpen(false);
  };

  const handleAIProposal = (proposal: AIProposedBooking) => {
    const targetDate = new Date(proposal.dateStr);
    let start = setHours(targetDate, proposal.startHour);
    start = setMinutes(start, 0);
    const end = addMinutes(start, proposal.durationHours * 60);

    setCurrentDate(targetDate);
    setViewMode('day'); // Switch to day view to see the result clearly
    
    setEditingBooking({
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      dockId: proposal.dockId,
      company: proposal.company,
      title: 'AI Scheduled Delivery',
      notes: proposal.notes
    });
    setIsModalOpen(true);
  };

  // --- Horizontal Drag Logic (Day View) ---

  useEffect(() => {
    if (!dragState) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - dragState.initialX;
      const minutesDelta = deltaX / dragState.pixelsPerMinute;
      const snappedMinutesDelta = Math.round(minutesDelta / 15) * 15;

      if (dragState.type === 'move') {
        const newStartMinutes = dragState.initialStartTime + snappedMinutesDelta;
        const minStart = settings.startHour * 60;
        if (newStartMinutes < minStart) return;

        const newStart = setMinutes(setHours(currentDate, 0), newStartMinutes);
        const newEnd = addMinutes(newStart, dragState.initialDuration);

        setBookings(prev => prev.map(b => 
          b.id === dragState.bookingId ? { ...b, startTime: newStart.toISOString(), endTime: newEnd.toISOString() } : b
        ));
      } else {
        const newDuration = Math.max(30, dragState.initialDuration + snappedMinutesDelta);
        const booking = bookings.find(b => b.id === dragState.bookingId);
        if (booking) {
          const start = parseISO(booking.startTime);
          const newEnd = addMinutes(start, newDuration);
           setBookings(prev => prev.map(b => 
            b.id === dragState.bookingId ? { ...b, endTime: newEnd.toISOString() } : b
          ));
        }
      }
    };

    const handleMouseUp = () => {
      setDragState(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragState, currentDate, settings.startHour]);

  const initDrag = (e: React.MouseEvent, booking: Booking, type: 'move' | 'resize') => {
    e.stopPropagation();
    e.preventDefault();
    const row = (e.target as HTMLElement).closest('.timeline-row');
    if (!row) return;
    const rowRect = row.getBoundingClientRect();
    const pixelsPerMinute = rowRect.width / totalDayMinutes;

    const start = parseISO(booking.startTime);
    const startMinutes = getHours(start) * 60 + getMinutes(start);
    const duration = differenceInMinutes(parseISO(booking.endTime), start);

    setDragState({
      bookingId: booking.id,
      type,
      initialX: e.clientX,
      initialStartTime: startMinutes,
      initialDuration: duration,
      pixelsPerMinute
    });
  };

  // --- View Renderers ---

  const renderDayView = () => {
    const timeSlots = [];
    for (let h = settings.startHour; h < settings.endHour; h++) {
      timeSlots.push({ hour: h, label: `${h}:00` });
    }

    const currentViewBookings = bookings.filter(b => isSameDay(parseISO(b.startTime), currentDate));
    
    // Calculate position percentage
    const getPositionStyle = (startTime: string, endTime: string) => {
      const start = parseISO(startTime);
      const end = parseISO(endTime);
      const dayStart = setHours(startOfDay(currentDate), settings.startHour);
      const startOffset = differenceInMinutes(start, dayStart);
      const duration = differenceInMinutes(end, start);
      const left = (startOffset / totalDayMinutes) * 100;
      const width = (duration / totalDayMinutes) * 100;
      return { left: `${Math.max(0, left)}%`, width: `${width}%` };
    };

    // Current Time Line
    const dayStart = setHours(startOfDay(new Date()), settings.startHour);
    const diff = differenceInMinutes(currentTime, dayStart);
    const currentTimePos = (isSameDay(currentDate, currentTime) && diff >= 0 && diff <= totalDayMinutes) 
      ? (diff / totalDayMinutes) * 100 
      : -1;

    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex-1 flex flex-col overflow-hidden">
        {/* X-Axis Header */}
        <div className="flex border-b border-gray-200 bg-gray-50/50">
          <div className="w-48 flex-shrink-0 border-r border-gray-200 p-4 bg-gray-50 flex items-center font-semibold text-gray-500 text-sm">
            DOCK DOOR
          </div>
          <div className="flex-1 flex overflow-hidden relative">
            {timeSlots.map(slot => (
              <div key={slot.hour} className="flex-1 border-r border-gray-200 last:border-0 p-2 text-xs font-medium text-gray-400 uppercase tracking-wide">
                {slot.label}
                <div className="flex h-full items-end pb-1 mt-1 gap-1 opacity-20">
                    <div className="h-2 w-px bg-gray-400"></div>
                    <div className="h-1 w-px bg-gray-400 mx-auto"></div>
                    <div className="h-2 w-px bg-gray-400"></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline Body */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden relative">
          {currentTimePos >= 0 && (
              <div className="absolute top-0 bottom-0 w-px bg-red-500 z-30 pointer-events-none" style={{ left: `calc(12rem + ${currentTimePos}%)` }}>
                <div className="absolute -top-1 -left-1.5 w-3 h-3 bg-red-500 rounded-full shadow-sm"></div>
                <div className="absolute top-2 left-1 bg-red-100 text-red-600 text-[9px] px-1 rounded font-bold">
                  {format(currentTime, 'HH:mm')}
                </div>
              </div>
          )}

          {docks.map(dock => (
            <div key={dock.id} className="flex border-b border-gray-100 min-h-[100px] group/row">
              <div className="w-48 flex-shrink-0 border-r border-gray-200 bg-white p-4 flex flex-col justify-center relative group-hover/row:bg-gray-50 transition-colors">
                <span className="font-bold text-slate-800 text-sm">{dock.name}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full w-fit mt-1 border ${dock.color.replace('text-', 'text-opacity-80 ')} bg-opacity-20`}>
                  {dock.type}
                </span>
              </div>
              <div 
                  className="flex-1 relative bg-white timeline-row hover:bg-gray-50/30 transition-colors"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const percent = x / rect.width;
                    const minutes = Math.floor(percent * totalDayMinutes);
                    handleCreateBooking(dock.id, undefined, minutes);
                  }}
              >
                <div className="absolute inset-0 flex pointer-events-none">
                    {timeSlots.map(slot => (
                      <div key={slot.hour} className="flex-1 border-r border-gray-100 last:border-0"></div>
                    ))}
                </div>
                {currentViewBookings.filter(b => b.dockId === dock.id).map(booking => {
                  const style = getPositionStyle(booking.startTime, booking.endTime);
                  const dockDef = docks.find(d => d.id === booking.dockId);
                  return (
                    <div 
                      key={booking.id}
                      className={`absolute top-2 bottom-2 rounded-md shadow-sm border text-xs overflow-hidden flex flex-col cursor-move group/block z-10 hover:z-20 ${dockDef?.color || 'bg-gray-200'}`}
                      style={style}
                      onClick={(e) => handleEditBooking(booking, e)}
                      onMouseDown={(e) => initDrag(e, booking, 'move')}
                    >
                        <div className="px-2 py-1 font-bold truncate select-none">{booking.company}</div>
                        <div className="px-2 text-[10px] opacity-90 truncate select-none">{booking.title}</div>
                        <div className="mt-auto px-2 pb-1 text-[9px] opacity-75 font-mono select-none">
                          {format(parseISO(booking.startTime), 'HH:mm')} - {format(parseISO(booking.endTime), 'HH:mm')}
                        </div>
                        <div className="absolute top-0 bottom-0 right-0 w-3 cursor-e-resize hover:bg-black/10 flex items-center justify-center opacity-0 group-hover/block:opacity-100" onMouseDown={(e) => initDrag(e, booking, 'resize')}>
                          <div className="h-4 w-1 bg-black/20 rounded-full"></div>
                        </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderWeekView = () => {
    const start = startOfWeek(currentDate, { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({ start, end: addDays(start, 6) });

    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex-1 flex flex-col overflow-hidden">
        {/* Header Row */}
        <div className="flex border-b border-gray-200 bg-gray-50">
          <div className="w-32 flex-shrink-0 border-r border-gray-200 p-3 bg-gray-50 flex items-center justify-center font-bold text-gray-500 text-xs uppercase tracking-wider">
            Dock
          </div>
          {weekDays.map(day => (
            <div key={day.toString()} className={`flex-1 p-3 text-center border-r border-gray-200 last:border-0 ${isSameDay(day, new Date()) ? 'bg-indigo-50' : ''}`}>
               <div className="text-xs font-medium text-gray-500 uppercase">{format(day, 'EEE')}</div>
               <div className={`text-sm font-bold ${isSameDay(day, new Date()) ? 'text-indigo-600' : 'text-gray-800'}`}>
                 {format(day, 'd')}
               </div>
            </div>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {docks.map(dock => (
            <div key={dock.id} className="flex border-b border-gray-100 min-h-[120px]">
              {/* Dock Header */}
              <div className="w-32 flex-shrink-0 border-r border-gray-200 bg-white p-3 flex flex-col justify-center">
                 <span className="font-bold text-slate-800 text-xs">{dock.name}</span>
                 <span className={`text-[10px] px-1.5 py-0.5 rounded-full w-fit mt-1 border ${dock.color.replace('text-', 'text-opacity-80 ')} bg-opacity-20`}>
                    {dock.type}
                 </span>
              </div>
              
              {/* Days Grid */}
              {weekDays.map(day => {
                const dayBookings = bookings.filter(b => 
                  b.dockId === dock.id && isSameDay(parseISO(b.startTime), day)
                ).sort((a, b) => parseISO(a.startTime).getTime() - parseISO(b.startTime).getTime());

                return (
                  <div 
                    key={day.toString()} 
                    className="flex-1 border-r border-gray-100 last:border-0 p-1 hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => handleCreateBooking(dock.id, day)}
                  >
                    <div className="space-y-1 h-full overflow-hidden">
                      {dayBookings.map(booking => (
                        <div 
                          key={booking.id}
                          className={`text-[10px] p-1 rounded border truncate cursor-pointer ${dock.color} hover:brightness-95`}
                          onClick={(e) => handleEditBooking(booking, e)}
                          title={`${booking.company} - ${format(parseISO(booking.startTime), 'HH:mm')}`}
                        >
                          <span className="font-bold mr-1">{format(parseISO(booking.startTime), 'HH:mm')}</span>
                          {booking.company}
                        </div>
                      ))}
                      {dayBookings.length === 0 && (
                        <div className="h-full flex items-center justify-center text-gray-300 text-xs opacity-0 hover:opacity-100">
                          <PlusIcon size={16} />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
    const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });
    const weekDaysHeader = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50">
           {weekDaysHeader.map(d => (
             <div key={d} className="py-2 text-center text-xs font-bold text-gray-500 uppercase">
               {d}
             </div>
           ))}
        </div>

        {/* Grid */}
        <div className="flex-1 grid grid-cols-7 auto-rows-fr overflow-y-auto">
           {calendarDays.map(day => {
             const isCurrentMonth = isSameMonth(day, monthStart);
             const isToday = isSameDay(day, new Date());
             const dayBookings = bookings.filter(b => isSameDay(parseISO(b.startTime), day));

             return (
               <div 
                 key={day.toString()} 
                 className={`border-b border-r border-gray-100 p-2 min-h-[100px] flex flex-col hover:bg-gray-50 transition-colors cursor-pointer ${!isCurrentMonth ? 'bg-gray-50/50' : ''}`}
                 onClick={() => {
                   setCurrentDate(day);
                   setViewMode('day');
                 }}
               >
                 <div className="flex justify-between items-start mb-1">
                   <span className={`text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full ${isToday ? 'bg-indigo-600 text-white' : isCurrentMonth ? 'text-gray-700' : 'text-gray-400'}`}>
                     {format(day, 'd')}
                   </span>
                   {dayBookings.length > 0 && (
                     <span className="text-[10px] text-gray-400 font-medium">
                       {dayBookings.length} stops
                     </span>
                   )}
                 </div>
                 
                 <div className="flex-1 space-y-1 overflow-hidden">
                   {dayBookings.slice(0, 4).map(b => (
                     <div key={b.id} className="text-[10px] truncate px-1 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {format(parseISO(b.startTime), 'HH:mm')} {b.company}
                     </div>
                   ))}
                   {dayBookings.length > 4 && (
                     <div className="text-[10px] text-gray-500 pl-1 italic">
                       + {dayBookings.length - 4} more
                     </div>
                   )}
                 </div>
               </div>
             );
           })}
        </div>
      </div>
    );
  };

  // Helper component for View Switcher
  const ViewSwitcher = () => (
    <div className="flex bg-gray-100 p-1 rounded-lg border border-gray-200">
      <button 
        onClick={() => setViewMode('day')}
        className={`p-1.5 rounded flex items-center gap-2 text-sm font-medium transition-all ${viewMode === 'day' ? 'bg-white shadow text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
      >
        <LayoutList size={16} /> <span className="hidden md:inline">Day</span>
      </button>
      <button 
        onClick={() => setViewMode('week')}
        className={`p-1.5 rounded flex items-center gap-2 text-sm font-medium transition-all ${viewMode === 'week' ? 'bg-white shadow text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
      >
        <CalendarDays size={16} /> <span className="hidden md:inline">Week</span>
      </button>
      <button 
        onClick={() => setViewMode('month')}
        className={`p-1.5 rounded flex items-center gap-2 text-sm font-medium transition-all ${viewMode === 'month' ? 'bg-white shadow text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
      >
        <Grid3X3 size={16} /> <span className="hidden md:inline">Month</span>
      </button>
    </div>
  );

  const getHeaderDateLabel = () => {
    if (viewMode === 'day') return format(currentDate, 'EEEE, MMM do');
    if (viewMode === 'week') {
      const start = startOfWeek(currentDate, { weekStartsOn: 1 });
      const end = addDays(start, 6);
      return `${format(start, 'MMM d')} - ${format(end, 'MMM d')}`;
    }
    if (viewMode === 'month') return format(currentDate, 'MMMM yyyy');
    return '';
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-slate-900 font-sans">
      
      {/* --- Top Navbar --- */}
      <header className="bg-white border-b border-gray-200 px-6 py-3 shadow-sm sticky top-0 z-40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-800 rounded-lg text-white shadow-lg">
              <Truck size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800 leading-tight">DockFlow</h1>
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Logistics Command</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ViewSwitcher />

            <div className="flex items-center bg-gray-100 rounded-lg p-1 border border-gray-200 shadow-inner">
              <button onClick={handlePrev} className="p-1.5 hover:bg-white rounded-md text-gray-500 hover:text-indigo-600 transition-colors">
                <ChevronLeft size={18} />
              </button>
              <div className="px-6 font-semibold text-sm w-48 text-center flex items-center justify-center gap-2">
                <Calendar size={14} className="text-indigo-500"/>
                {getHeaderDateLabel()}
              </div>
              <button onClick={handleNext} className="p-1.5 hover:bg-white rounded-md text-gray-500 hover:text-indigo-600 transition-colors">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Alerts */}
            {alerts.length > 0 && (
              <div className="relative group cursor-pointer">
                <div className="p-2 bg-red-50 text-red-600 rounded-full animate-pulse">
                   <Bell size={20} />
                </div>
                <div className="absolute top-0 right-0 w-3 h-3 bg-red-600 rounded-full border-2 border-white"></div>
                {/* Tooltip */}
                <div className="absolute right-0 top-full mt-2 w-64 bg-white shadow-xl rounded-lg border border-gray-100 p-3 hidden group-hover:block z-50">
                  <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Upcoming Deliveries</h4>
                  {alerts.map(b => (
                    <div key={b.id} className="text-sm mb-1 pb-1 border-b border-gray-50 last:border-0">
                      <span className="font-bold">{format(parseISO(b.startTime), 'HH:mm')}</span> - {b.company}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button 
               onClick={handleToday}
               className="text-sm font-medium text-slate-600 hover:bg-slate-100 px-3 py-1.5 rounded-md transition-colors"
            >
               Today
            </button>
            
            <button 
               onClick={() => setIsSettingsOpen(true)}
               className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors"
            >
               <Settings size={20} />
            </button>
            
            <button 
               onClick={() => handleCreateBooking()}
               className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-sm"
            >
               <Package size={18} />
               New Booking
            </button>
          </div>
        </div>
      </header>

      {/* --- Main Content --- */}
      <main className="flex-1 overflow-hidden flex flex-col p-4">
        {viewMode === 'day' && renderDayView()}
        {viewMode === 'week' && renderWeekView()}
        {viewMode === 'month' && renderMonthView()}
      </main>

      <BookingModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveBooking}
        onDelete={handleDeleteBooking}
        initialData={editingBooking}
        docks={docks}
      />

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={setSettings}
        docks={docks}
        onUpdateDocks={setDocks}
      />

      <Assistant 
        docks={docks}
        onProposeBooking={handleAIProposal}
      />
    </div>
  );
}

// Icon helper
const PlusIcon = ({ size }: { size: number }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);

export default App;