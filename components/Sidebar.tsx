
import React, { useState } from 'react';
import { ViewType } from '../types';
import { MONTHS, DAYS_OF_WEEK } from '../constants';

interface SidebarProps {
  currentDate: Date;
  onViewChange: (view: ViewType) => void;
  currentView: ViewType;
  onDateSelect: (date: Date) => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentDate, onViewChange, currentView, onDateSelect, isOpen, onClose }) => {
  const [navDate, setNavDate] = useState(new Date(currentDate));
  
  const year = navDate.getFullYear();
  const month = navDate.getMonth();
  const todayDate = new Date().getDate();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i);

  const shiftMonth = (dir: number) => {
    setNavDate(new Date(year, month + dir, 1));
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-[60] lg:hidden backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="fixed lg:static inset-y-0 left-0 w-80 bg-white border-r border-gray-100 h-full flex flex-col p-6 overflow-y-auto z-[70] animate-in slide-in-from-left duration-300">
        
        {/* Samsung Takvim Logo */}
        <div className="flex items-center space-x-4 mb-8 mt-2">
          <div className="w-12 h-12 bg-[#ff4d4d] rounded-2xl flex flex-col items-center justify-center text-white shadow-lg relative overflow-hidden">
             <div className="bg-white/20 w-full h-3 absolute top-0"></div>
             <span className="text-xl font-black mt-1">{todayDate}</span>
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-gray-800">Takvim</span>
        </div>

        {/* Samsung Hesabı */}
        <div className="mb-6">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-[28px] border border-gray-100 active:bg-gray-100 transition-colors cursor-pointer">
             <div className="flex items-center space-x-3">
               <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white shadow-md">
                  <i className="fa-solid fa-user text-sm"></i>
               </div>
               <div className="min-w-0">
                  <p className="text-sm font-bold text-gray-800 truncate">Samsung hesabı</p>
                  <p className="text-[10px] text-gray-500 font-medium truncate">samsung@takvim.com</p>
               </div>
             </div>
             <i className="fa-solid fa-chevron-right text-[10px] text-gray-300 ml-2"></i>
          </div>
        </div>

        {/* Menü Seçenekleri */}
        <nav className="flex flex-col space-y-1 mb-8">
          <button 
            onClick={() => { onViewChange(ViewType.DAY); onClose(); }}
            className={`flex items-center space-x-4 p-4 rounded-2xl transition-all ${currentView === ViewType.DAY ? 'bg-blue-50 text-blue-600 shadow-sm' : 'hover:bg-gray-50 text-gray-600'}`}
          >
            <i className="fa-solid fa-calendar-day text-lg"></i>
            <span className="font-bold">Gün</span>
          </button>
          <button 
            onClick={() => { onViewChange(ViewType.WEEK); onClose(); }}
            className={`flex items-center space-x-4 p-4 rounded-2xl transition-all ${currentView === ViewType.WEEK ? 'bg-blue-50 text-blue-600 shadow-sm' : 'hover:bg-gray-50 text-gray-600'}`}
          >
            <i className="fa-solid fa-calendar-week text-lg"></i>
            <span className="font-bold">Hafta</span>
          </button>
          <button 
            onClick={() => { onViewChange(ViewType.MONTH); onClose(); }}
            className={`flex items-center space-x-4 p-4 rounded-2xl transition-all ${currentView === ViewType.MONTH ? 'bg-blue-50 text-blue-600 shadow-sm' : 'hover:bg-gray-50 text-gray-600'}`}
          >
            <i className="fa-solid fa-table-cells-large text-lg"></i>
            <span className="font-bold">Ay</span>
          </button>
          <button 
            onClick={() => { onViewChange(ViewType.YEAR); onClose(); }}
            className={`flex items-center space-x-4 p-4 rounded-2xl transition-all ${currentView === ViewType.YEAR ? 'bg-blue-50 text-blue-600 shadow-sm' : 'hover:bg-gray-50 text-gray-600'}`}
          >
            <i className="fa-solid fa-calendar text-lg"></i>
            <span className="font-bold">Yıl</span>
          </button>
        </nav>

        {/* Mini Takvim */}
        <div className="mb-8 bg-gray-50/50 p-4 rounded-[32px] border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-sm text-gray-800 uppercase tracking-widest">{MONTHS[month]} {year}</h3>
            <div className="flex space-x-1">
              <button onClick={() => shiftMonth(-1)} className="w-8 h-8 flex items-center justify-center text-gray-400 active:text-blue-600">
                <i className="fa-solid fa-chevron-left text-[10px]"></i>
              </button>
              <button onClick={() => shiftMonth(1)} className="w-8 h-8 flex items-center justify-center text-gray-400 active:text-blue-600">
                <i className="fa-solid fa-chevron-right text-[10px]"></i>
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-gray-300 mb-2">
            {DAYS_OF_WEEK.map(d => <div key={d}>{d[0]}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {calendarDays.map((day, idx) => (
              <div 
                key={idx} 
                onClick={() => day && onDateSelect(new Date(year, month, day))}
                className={`h-9 w-9 flex items-center justify-center rounded-xl text-xs font-bold cursor-pointer transition-all
                  ${(day === currentDate.getDate() && month === currentDate.getMonth() && year === currentDate.getFullYear()) ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-600 hover:bg-white'}
                  ${day === null ? 'invisible' : ''}
                `}
              >
                {day}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-auto border-t border-gray-100 pt-6">
          <div className="flex justify-between items-center mb-4 px-1">
            <h4 className="font-bold text-xs uppercase text-gray-400 tracking-widest">Takvimlerim</h4>
            <i className="fa-solid fa-gear text-gray-300 cursor-pointer"></i>
          </div>
          <div className="flex flex-col space-y-3 px-1 pb-4">
            <div className="flex items-center space-x-4 cursor-pointer group">
              <div className="w-5 h-5 rounded-md border-2 border-blue-600 bg-blue-600 flex items-center justify-center text-white text-[10px]">
                <i className="fa-solid fa-check"></i>
              </div>
              <span className="text-sm font-bold text-gray-600">Etkinlikler</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
