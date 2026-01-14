
import React, { useState, useMemo, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import EventModal from './components/EventModal';
import { ViewType, CalendarEvent } from './types';
import { MONTHS, DAYS_OF_WEEK } from './constants';

const App: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<ViewType>(ViewType.MONTH);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  
  const [events, setEvents] = useState<CalendarEvent[]>(() => {
    try {
      const saved = localStorage.getItem('samsung_calendar_events');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Parse error", e);
    }
    return [
      {
        id: '1',
        title: 'Samsung Takvim Hoş Geldiniz',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 3600000).toISOString(),
        color: '#2d7ff9',
        isAllDay: false,
        description: 'Android 7.0 One UI 7.0 deneyimi.'
      }
    ];
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => {
    localStorage.setItem('samsung_calendar_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navigate = (direction: number) => {
    const newDate = new Date(currentDate);
    if (view === ViewType.MONTH) {
      newDate.setMonth(currentDate.getMonth() + direction);
    } else if (view === ViewType.WEEK) {
      newDate.setDate(currentDate.getDate() + (direction * 7));
    } else if (view === ViewType.YEAR) {
      newDate.setFullYear(currentDate.getFullYear() + direction);
    } else {
      newDate.setDate(currentDate.getDate() + direction);
    }
    setCurrentDate(newDate);
  };

  const handleAddClick = (date: Date = new Date()) => {
    setSelectedDate(date);
    setEditingEvent(null);
    setIsModalOpen(true);
  };

  const handleEventClick = (event: CalendarEvent) => {
    setEditingEvent(event);
    setIsModalOpen(true);
  };

  const handleSaveEvent = (event: CalendarEvent) => {
    setEvents(prev => {
      const idx = prev.findIndex(e => e.id === event.id);
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = event;
        return updated;
      }
      return [...prev, event];
    });
  };

  const handleDeleteEvent = (id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
    setIsModalOpen(false);
  };

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return events.filter(e => 
      e.title.toLowerCase().indexOf(q) !== -1 || 
      (e.description && e.description.toLowerCase().indexOf(q) !== -1)
    );
  }, [events, searchQuery]);

  const monthData = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const days = [];
    // Adjust for Monday start if needed, but keeping standard Sunday start for Samsung look
    for (let i = firstDay; i > 0; i--) {
      days.push({ day: prevMonthDays - i + 1, month: month - 1, year, isCurrentMonth: false });
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ day: i, month, year, isCurrentMonth: true });
    }
    const totalSlots = 42;
    const nextMonthDays = totalSlots - days.length;
    for (let i = 1; i <= nextMonthDays; i++) {
      days.push({ day: i, month: month + 1, year, isCurrentMonth: false });
    }
    return days;
  }, [currentDate]);

  const weekData = useMemo(() => {
    const start = new Date(currentDate);
    start.setDate(currentDate.getDate() - currentDate.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [currentDate]);

  const timeSlots = Array.from({ length: 24 }, (_, i) => i);

  const getYearMonthDays = (targetYear: number, targetMonth: number) => {
    const firstDay = new Date(targetYear, targetMonth, 1).getDay();
    const daysInMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden text-[#1a1a1a]">
      <Sidebar 
        currentDate={currentDate} 
        onViewChange={setView} 
        currentView={view} 
        onDateSelect={setCurrentDate}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      <main className="flex-1 flex flex-col min-w-0 bg-white relative">
        <header className="px-4 lg:px-8 py-5 flex items-center justify-between border-b border-gray-100 z-40 bg-white">
          <div className="flex items-center space-x-4 lg:space-x-6">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-3 hover:bg-gray-100 rounded-full text-gray-500 active:bg-gray-200 transition-colors">
              <i className="fa-solid fa-bars-staggered text-xl"></i>
            </button>
            <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-gray-900">
              {view === ViewType.YEAR ? currentDate.getFullYear() : (
                <>{MONTHS[currentDate.getMonth()]} <span className="text-gray-400 font-medium ml-1">{currentDate.getFullYear()}</span></>
              )}
            </h1>
            <div className="flex bg-gray-100 p-1.5 rounded-2xl">
              <button onClick={() => navigate(-1)} className="p-1.5 lg:p-2 hover:bg-white rounded-xl transition-all text-gray-500 shadow-sm shadow-transparent hover:shadow-gray-200">
                <i className="fa-solid fa-chevron-left text-[10px]"></i>
              </button>
              <button onClick={() => navigate(1)} className="p-1.5 lg:p-2 hover:bg-white rounded-xl transition-all text-gray-500 shadow-sm shadow-transparent hover:shadow-gray-200">
                <i className="fa-solid fa-chevron-right text-[10px]"></i>
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-3">
             <div className={`flex items-center bg-gray-100 rounded-full px-4 py-2.5 transition-all duration-500 ${isSearching ? 'w-48 lg:w-72 border border-blue-200 bg-white shadow-sm' : 'w-11 overflow-hidden cursor-pointer hover:bg-gray-200'}`} 
                  onClick={() => !isSearching && setIsSearching(true)}>
                <i className="fa-solid fa-magnifying-glass text-gray-500 shrink-0"></i>
                {isSearching && (
                   <div className="flex items-center flex-1 ml-3 animate-in fade-in duration-300">
                    <input 
                      autoFocus
                      type="text" 
                      placeholder="Ara..." 
                      className="bg-transparent border-none outline-none text-sm font-semibold w-full text-gray-800"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <button onClick={(e) => { e.stopPropagation(); setIsSearching(false); setSearchQuery(''); }} className="text-gray-400 hover:text-gray-600 px-1">
                      <i className="fa-solid fa-xmark"></i>
                    </button>
                   </div>
                )}
             </div>

             <button 
                onClick={() => setCurrentDate(new Date())}
                className="hidden sm:block px-5 py-2.5 hover:bg-gray-100 rounded-full text-[#2d7ff9] font-bold text-xs uppercase tracking-wider active:bg-gray-200 transition-colors"
             >
               Bugün
             </button>
          </div>
        </header>

        <div className="flex-1 overflow-auto bg-white relative no-scrollbar">
          {searchQuery && (
            <div className="absolute inset-0 bg-white z-[55] p-6 overflow-y-auto animate-in fade-in zoom-in-95 duration-300">
               <div className="flex justify-between items-center mb-8">
                 <h2 className="text-lg font-bold text-gray-400 uppercase tracking-widest">Arama Sonuçları</h2>
                 <span className="text-xs font-bold text-blue-600 bg-blue-50 px-4 py-1.5 rounded-full">{filteredEvents.length} etkinlik bulundu</span>
               </div>
               <div className="grid gap-4">
                 {filteredEvents.length > 0 ? filteredEvents.map(event => (
                   <div key={event.id} onClick={() => { handleEventClick(event); setSearchQuery(''); setIsSearching(false); }} className="p-5 bg-gray-50 rounded-[28px] border border-transparent hover:border-blue-200 hover:bg-white hover:shadow-xl hover:shadow-blue-900/5 cursor-pointer flex items-center space-x-5 transition-all">
                      <div className="w-12 h-12 rounded-[18px] flex items-center justify-center text-white shrink-0 shadow-lg" style={{ backgroundColor: event.color }}>
                        <i className="fa-solid fa-calendar-check text-lg"></i>
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-gray-900 text-lg truncate">{event.title}</p>
                        <p className="text-xs text-gray-400 font-semibold mt-0.5">
                          {new Date(event.startDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                      </div>
                   </div>
                 )) : (
                   <div className="flex flex-col items-center justify-center py-32 opacity-20">
                     <i className="fa-solid fa-magnifying-glass text-8xl mb-6"></i>
                     <p className="font-black text-xl">Sonuç Bulunamadı</p>
                   </div>
                 )}
               </div>
            </div>
          )}

          {view === ViewType.MONTH && (
            <div className="h-full flex flex-col p-2 lg:p-4 animate-in fade-in duration-500">
              <div className="grid grid-cols-7 mb-2">
                {DAYS_OF_WEEK.map(day => (
                  <div key={day} className="text-center text-[11px] font-black text-gray-300 py-3 uppercase tracking-widest">
                    {day}
                  </div>
                ))}
              </div>
              <div className="flex-1 grid grid-cols-7 grid-rows-6 gap-1 lg:gap-2">
                {monthData.map((d, idx) => {
                  const dayDate = d.day ? new Date(d.year, d.month, d.day) : null;
                  const isToday = dayDate && dayDate.toDateString() === new Date().toDateString();
                  const dayEvents = dayDate ? events.filter(e => {
                    const start = new Date(e.startDate);
                    return start.getDate() === d.day && start.getMonth() === d.month && start.getFullYear() === d.year;
                  }) : [];

                  return (
                    <div 
                      key={idx} 
                      onClick={() => dayDate && handleAddClick(dayDate)}
                      className={`relative bg-white rounded-2xl lg:rounded-[24px] p-1 lg:p-2 border border-transparent hover:bg-gray-50 transition-all cursor-pointer flex flex-col min-h-0
                        ${!d.isCurrentMonth ? 'opacity-25' : ''}
                      `}
                    >
                      <div className="flex justify-center items-center mb-1">
                        <span className={`w-7 h-7 lg:w-9 lg:h-9 flex items-center justify-center text-xs lg:text-sm font-bold rounded-full transition-all
                          ${isToday ? 'bg-[#f53d3d] text-white shadow-lg shadow-red-200' : 'text-gray-700'}
                        `}>
                          {d.day}
                        </span>
                      </div>
                      <div className="flex-1 space-y-1 overflow-hidden mt-1">
                        {dayEvents.map(event => (
                          <div 
                            key={event.id}
                            onClick={(e) => { e.stopPropagation(); handleEventClick(event); }}
                            className="px-2 py-1 rounded-lg text-[9px] lg:text-[10px] font-bold text-white truncate shadow-sm active:scale-95 transition-transform"
                            style={{ backgroundColor: event.color }}
                          >
                            {event.title}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {view === ViewType.WEEK && (
            <div className="h-full flex flex-col animate-in slide-in-from-right-10 duration-500">
              <div className="grid grid-cols-[65px_1fr] lg:grid-cols-[90px_1fr] bg-white border-b border-gray-100 sticky top-0 z-20">
                <div className="border-r border-gray-100"></div>
                <div className="grid grid-cols-7">
                  {weekData.map((d, i) => (
                    <div key={i} className="py-3 lg:py-5 text-center">
                      <div className="text-[10px] font-black text-gray-300 uppercase mb-2 tracking-widest">{DAYS_OF_WEEK[i]}</div>
                      <div className={`w-9 h-9 lg:w-11 lg:h-11 mx-auto flex items-center justify-center rounded-full text-base lg:text-xl font-bold transition-all
                        ${d.toDateString() === new Date().toDateString() ? 'bg-[#f53d3d] text-white shadow-lg shadow-red-100' : 'text-gray-800'}
                      `}>
                        {d.getDate()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex-1 overflow-y-auto relative no-scrollbar">
                <div className="grid grid-cols-[65px_1fr] lg:grid-cols-[90px_1fr]">
                  <div className="bg-white border-r border-gray-100">
                    {timeSlots.map(t => (
                      <div key={t} className="h-24 text-[10px] font-black text-gray-300 text-right pr-3 lg:pr-5 pt-2">
                        {t < 10 ? '0'+t : t}:00
                      </div>
                    ))}
                  </div>
                  <div className="relative grid grid-cols-7 bg-white/50">
                    {timeSlots.map(t => (
                      <div key={t} className="h-24 border-b border-gray-50 flex">
                        {Array.from({ length: 7 }).map((_, i) => (
                          <div key={i} className="flex-1 border-r border-gray-50/50 hover:bg-blue-50/20 transition-colors" onClick={() => {
                            const d = new Date(weekData[i]);
                            d.setHours(t);
                            handleAddClick(d);
                          }}></div>
                        ))}
                      </div>
                    ))}
                    {events.map(event => {
                      const start = new Date(event.startDate);
                      const dayIdx = weekData.findIndex(d => d.toDateString() === start.toDateString());
                      if (dayIdx === -1) return null;
                      const hourHeight = 96;
                      const top = (start.getHours() * hourHeight) + (start.getMinutes() / 60 * hourHeight);
                      const duration = (new Date(event.endDate).getTime() - start.getTime()) / (1000 * 60 * 60);
                      return (
                        <div 
                          key={event.id}
                          onClick={() => handleEventClick(event)}
                          className="absolute rounded-[18px] px-3 py-2 text-[11px] font-bold text-white shadow-xl cursor-pointer hover:brightness-105 active:scale-95 transition-all overflow-hidden"
                          style={{ 
                            left: `calc(${dayIdx * (100/7)}% + 6px)`, 
                            width: `calc(${100/7}% - 12px)`,
                            top: `${top}px`,
                            height: `${Math.max(duration * hourHeight, 32)}px`,
                            backgroundColor: event.color
                          }}
                        >
                          <div className="truncate">{event.title}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {view === ViewType.DAY && (
            <div className="h-full flex flex-col animate-in slide-in-from-right-10 duration-500">
               <div className="p-8 lg:p-12 bg-white border-b border-gray-50 flex items-center space-x-8 sticky top-0 z-20">
                 <div className="w-16 h-16 lg:w-20 lg:h-20 bg-[#2d7ff9] rounded-[32px] flex items-center justify-center text-white text-3xl lg:text-4xl font-black shadow-2xl shadow-blue-200">
                    {currentDate.getDate()}
                 </div>
                 <div>
                    <div className="text-gray-400 font-black uppercase text-xs tracking-[0.2em] mb-1">{DAYS_OF_WEEK[currentDate.getDay()]}</div>
                    <div className="text-2xl lg:text-3xl font-black text-gray-900">{MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}</div>
                 </div>
               </div>
               <div className="flex-1 overflow-y-auto no-scrollbar">
                 <div className="grid grid-cols-[90px_1fr] lg:grid-cols-[120px_1fr] bg-white">
                    <div className="border-r border-gray-100">
                       {timeSlots.map(t => (
                         <div key={t} className="h-28 text-[11px] font-black text-gray-300 text-right pr-5 lg:pr-8 pt-4">
                            {t < 10 ? '0'+t : t}:00
                         </div>
                       ))}
                    </div>
                    <div className="relative">
                       {timeSlots.map(t => (
                         <div key={t} className="h-28 border-b border-gray-50 hover:bg-gray-50 transition-colors" onClick={() => {
                           const d = new Date(currentDate);
                           d.setHours(t);
                           handleAddClick(d);
                         }}></div>
                       ))}
                       {events.filter(e => new Date(e.startDate).toDateString() === currentDate.toDateString()).map(event => {
                         const start = new Date(event.startDate);
                         const hourHeight = 112;
                         const top = (start.getHours() * hourHeight) + (start.getMinutes() / 60 * hourHeight);
                         const duration = (new Date(event.endDate).getTime() - start.getTime()) / (1000 * 60 * 60);
                         return (
                           <div 
                             key={event.id}
                             onClick={() => handleEventClick(event)}
                             className="absolute left-6 right-12 rounded-[32px] p-6 text-base font-bold text-white shadow-2xl cursor-pointer hover:brightness-105 active:scale-[0.98] transition-all"
                             style={{ 
                               top: `${top}px`,
                               height: `${Math.max(duration * hourHeight, 56)}px`,
                               backgroundColor: event.color
                             }}
                           >
                             <div className="flex justify-between items-start">
                               <span className="truncate pr-2">{event.title}</span>
                               <span className="opacity-70 text-[11px] font-black shrink-0">
                                 {new Date(event.startDate).toLocaleTimeString('tr-TR', {hour: '2-digit', minute:'2-digit'})}
                               </span>
                             </div>
                             {duration > 0.5 && <p className="font-medium opacity-80 mt-2 text-xs line-clamp-3 leading-relaxed">{event.description}</p>}
                           </div>
                         );
                       })}
                    </div>
                 </div>
               </div>
            </div>
          )}

          {view === ViewType.YEAR && (
            <div className="h-full p-6 lg:p-12 animate-in fade-in zoom-in-95 duration-700 overflow-y-auto no-scrollbar">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 lg:gap-20">
                {MONTHS.map((m, mIdx) => {
                  const miniDays = getYearMonthDays(currentDate.getFullYear(), mIdx);
                  return (
                    <div key={m} className="flex flex-col cursor-pointer group p-6 rounded-[40px] hover:bg-gray-50 transition-all active:scale-95" onClick={() => {
                      const d = new Date(currentDate);
                      d.setMonth(mIdx);
                      setCurrentDate(d);
                      setView(ViewType.MONTH);
                    }}>
                      <h4 className="text-2xl font-black mb-6 text-[#2d7ff9] group-hover:translate-x-1 transition-transform">{m}</h4>
                      <div className="grid grid-cols-7 gap-y-4 gap-x-2">
                        {DAYS_OF_WEEK.map(d => (
                          <div key={d} className="text-[10px] font-black text-gray-200 text-center uppercase tracking-widest">{d[0]}</div>
                        ))}
                        {miniDays.map((day, dIdx) => {
                          const isToday = day && 
                                          day === new Date().getDate() && 
                                          mIdx === new Date().getMonth() && 
                                          currentDate.getFullYear() === new Date().getFullYear();
                          return (
                            <div key={dIdx} className={`h-7 w-7 flex items-center justify-center text-[11px] font-bold rounded-full transition-all
                                ${isToday ? 'bg-[#f53d3d] text-white shadow-lg' : 'text-gray-700'}
                                ${!day && 'invisible'}
                            `}>
                              {day}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <button 
          onClick={() => handleAddClick()}
          className="fixed bottom-12 right-10 lg:right-14 w-16 h-16 bg-[#2d7ff9] rounded-full flex items-center justify-center text-white shadow-2xl hover:scale-110 active:scale-90 transition-all z-[45] ripple-effect"
        >
          <i className="fa-solid fa-plus text-2xl"></i>
        </button>
      </main>

      <EventModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveEvent}
        onDelete={handleDeleteEvent}
        selectedDate={selectedDate}
        editingEvent={editingEvent}
      />
    </div>
  );
};

export default App;
