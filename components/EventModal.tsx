
import React, { useState, useEffect } from 'react';
import { CalendarEvent } from '../types';
import { COLORS } from '../constants';
import { parseEventWithGemini } from '../services/geminiService';

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (event: CalendarEvent) => void;
  onDelete: (id: string) => void;
  selectedDate: Date | null;
  editingEvent?: CalendarEvent | null;
}

const EventModal: React.FC<EventModalProps> = ({ isOpen, onClose, onSave, onDelete, selectedDate, editingEvent }) => {
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [description, setDescription] = useState('');
  const [isAllDay, setIsAllDay] = useState(false);
  const [isSmartLoading, setIsSmartLoading] = useState(false);
  const [smartInput, setSmartInput] = useState('');

  useEffect(() => {
    if (editingEvent) {
      setTitle(editingEvent.title);
      setStartDate(editingEvent.startDate.slice(0, 16));
      setEndDate(editingEvent.endDate.slice(0, 16));
      setColor(editingEvent.color);
      setDescription(editingEvent.description || '');
      setIsAllDay(editingEvent.isAllDay);
    } else if (selectedDate) {
      setTitle('');
      const start = new Date(selectedDate);
      const end = new Date(selectedDate);
      end.setHours(start.getHours() + 1);
      
      setStartDate(start.toISOString().slice(0, 16));
      setEndDate(end.toISOString().slice(0, 16));
      setColor(COLORS[0]);
      setDescription('');
      setIsAllDay(false);
    }
  }, [editingEvent, selectedDate, isOpen]);

  const handleSmartParse = async () => {
    if (!smartInput.trim()) return;
    setIsSmartLoading(true);
    const parsed = await parseEventWithGemini(smartInput);
    if (parsed) {
      setTitle(parsed.title);
      setStartDate(parsed.startDate.slice(0, 16));
      setEndDate(parsed.endDate.slice(0, 16));
      setDescription(parsed.description || '');
      setSmartInput('');
    }
    setIsSmartLoading(false);
  };

  const handleSave = () => {
    if (!title) return;
    onSave({
      id: editingEvent?.id || Math.random().toString(36).substr(2, 9),
      title,
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      color,
      description,
      isAllDay,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white rounded-[40px] w-full max-w-lg shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 duration-300">
        <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
          <div>
            <h2 className="text-2xl font-black text-gray-900">{editingEvent ? 'Etkinliği Düzenle' : 'Etkinlik Ekle'}</h2>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">One UI Takvim</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center bg-white rounded-full shadow-sm text-gray-400 hover:text-red-500 transition-all">
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        </div>

        <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto no-scrollbar">
          {!editingEvent && (
            <div className="bg-blue-50 p-6 rounded-[28px] space-y-3 border border-blue-100/50">
              <label className="text-[11px] font-black text-blue-600 uppercase tracking-widest block">Akıllı Programlama (AI)</label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  placeholder="örn: Yarın saat 15:00'da doktor randevusu"
                  className="flex-1 px-5 py-3 bg-white border-none rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-400 text-sm font-medium"
                  value={smartInput}
                  onChange={(e) => setSmartInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSmartParse()}
                />
                <button 
                  onClick={handleSmartParse}
                  disabled={isSmartLoading}
                  className="w-14 h-14 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 disabled:opacity-50 flex items-center justify-center"
                >
                  {isSmartLoading ? <i className="fa-solid fa-circle-notch fa-spin text-lg"></i> : <i className="fa-solid fa-sparkles text-lg"></i>}
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Etkinlik Adı</label>
            <input
              type="text"
              placeholder="Neler oluyor?"
              className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-400 text-xl font-bold"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Başlangıç</label>
              <input
                type="datetime-local"
                className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-400 text-sm font-bold"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Bitiş</label>
              <input
                type="datetime-local"
                className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-400 text-sm font-bold"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center space-x-4 bg-gray-50 p-4 rounded-2xl">
            <div className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${isAllDay ? 'bg-blue-600' : 'bg-gray-300'}`} onClick={() => setIsAllDay(!isAllDay)}>
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isAllDay ? 'left-7' : 'left-1'}`}></div>
            </div>
            <label className="text-sm font-bold text-gray-700">Tüm gün</label>
          </div>

          <div>
            <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Kategori Rengi</label>
            <div className="flex flex-wrap gap-3">
              {COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-10 h-10 rounded-2xl border-4 transition-all ${color === c ? 'border-gray-200 scale-110 shadow-lg' : 'border-transparent hover:scale-105'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Notlar</label>
            <textarea
              rows={3}
              placeholder="Detay ekleyin..."
              className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-400 text-sm font-medium resize-none"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>

        <div className="p-8 bg-gray-50/50 flex space-x-4">
          {editingEvent && (
            <button 
              onClick={() => onDelete(editingEvent.id)}
              className="flex-none w-14 h-14 flex items-center justify-center bg-red-50 text-red-500 rounded-2xl hover:bg-red-100 transition-all"
            >
              <i className="fa-solid fa-trash-can text-lg"></i>
            </button>
          )}
          <button 
            onClick={onClose}
            className="flex-1 py-4 bg-white border border-gray-100 rounded-2xl font-bold text-gray-600 hover:bg-gray-100 transition-all"
          >
            İptal
          </button>
          <button 
            onClick={handleSave}
            className="flex-[2] py-4 bg-blue-600 rounded-2xl font-black text-white hover:bg-blue-700 transition-all shadow-xl shadow-blue-200"
          >
            {editingEvent ? 'Güncelle' : 'Kaydet'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventModal;
