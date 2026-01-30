import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

const CalendarWidget = ({ selectedDate, onDateSelect, events = [] }) => {
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const daysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

    const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
    const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

    const handleDateClick = (day) => {
        const clickedDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
        onDateSelect(clickedDate);
    };

    const isSelected = (day) => {
        if (!selectedDate) return false;
        return (
            selectedDate.getDate() === day &&
            selectedDate.getMonth() === currentMonth.getMonth() &&
            selectedDate.getFullYear() === currentMonth.getFullYear()
        );
    };

    const isToday = (day) => {
        const today = new Date();
        return (
            today.getDate() === day &&
            today.getMonth() === currentMonth.getMonth() &&
            today.getFullYear() === currentMonth.getFullYear()
        );
    };

    const hasEvent = (day) => {
        return events.some(event => {
            const eventDate = new Date(event.date);
            return (
                eventDate.getDate() === day &&
                eventDate.getMonth() === currentMonth.getMonth() &&
                eventDate.getFullYear() === currentMonth.getFullYear()
            );
        });
    };

    const days = [];
    for (let i = 0; i < firstDayOfMonth(currentMonth); i++) {
        days.push(<div key={`empty-${i}`} className="p-2"></div>);
    }
    for (let i = 1; i <= daysInMonth(currentMonth); i++) {
        const selected = isSelected(i);
        const today = isToday(i);
        const eventNearby = hasEvent(i);

        days.push(
            <div key={i} className="relative flex flex-col items-center group">
                <button
                    onClick={() => handleDateClick(i)}
                    className={`h-9 w-9 text-xs font-black rounded-full transition-all flex items-center justify-center relative z-10 ${selected
                            ? 'bg-red-800 text-white shadow-lg'
                            : 'hover:bg-gray-50 text-gray-700'
                        }`}
                >
                    {i}
                </button>
                {/* Indicators */}
                <div className="flex gap-0.5 mt-0.5 min-h-[4px]">
                    {today && !selected && <div className="w-1 h-1 bg-red-600 rounded-full"></div>}
                    {eventNearby && !selected && <div className="w-1 h-1 bg-gray-300 rounded-full"></div>}
                </div>
            </div>
        );
    }

    const monthName = currentMonth.toLocaleString('default', { month: 'long' });
    const year = currentMonth.getFullYear();

    return (
        <div className="bg-white rounded-[2rem] p-8 shadow-xl shadow-gray-200/50 border border-gray-100">
            <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-black text-gray-900 leading-none">
                    {monthName} <span className="text-gray-200 ml-1">{year}</span>
                </h3>
                <div className="flex gap-2">
                    <button onClick={prevMonth} className="p-2 hover:bg-gray-50 rounded-xl text-gray-400 transition-all active:scale-90"><ChevronLeft className="w-4 h-4" /></button>
                    <button onClick={nextMonth} className="p-2 hover:bg-gray-50 rounded-xl text-gray-400 transition-all active:scale-90"><ChevronRight className="w-4 h-4" /></button>
                </div>
            </div>

            <div className="grid grid-cols-7 gap-1">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, idx) => (
                    <div key={idx} className="text-[10px] font-black text-gray-300 uppercase text-center py-2 tracking-widest">{day}</div>
                ))}
                {days}
            </div>

            {selectedDate && (
                <div className="mt-8 pt-6 border-t border-gray-50 flex items-center justify-between">
                    <div className="text-[10px] font-black text-red-800 uppercase tracking-[0.2em] flex items-center gap-2">
                        <div className="w-1 h-1 bg-red-800 animate-pulse rounded-full"></div>
                        {selectedDate.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                    </div>
                    <button
                        onClick={() => onDateSelect(null)}
                        className="p-1.5 hover:bg-red-50 text-red-400 rounded-lg transition-colors"
                        title="Clear Filter"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default CalendarWidget;
