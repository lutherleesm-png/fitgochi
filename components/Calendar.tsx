'use client';

import React, { useState, useEffect } from 'react';
import { getMonthLogs, DailyLog, getTodayString } from '@/lib/db';

interface CalendarProps {
  onDateClick: (date: string, log?: DailyLog) => void;
  onClose: () => void;
}

export default function Calendar({ onDateClick, onClose }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [logs, setLogs] = useState<Record<string, DailyLog>>({});
  const [loading, setLoading] = useState(true);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;

  useEffect(() => {
    const fetchLogs = async () => {
      setLoading(true);
      try {
        const monthLogs = await getMonthLogs(year, month);
        const logsMap: Record<string, DailyLog> = {};
        monthLogs.forEach((log) => {
          logsMap[log.date] = log;
        });
        setLogs(logsMap);
      } catch (error) {
        console.error('Failed to fetch logs:', error);
      }
      setLoading(false);
    };

    fetchLogs();
  }, [year, month]);

  const goToPrevMonth = () => {
    setCurrentDate(new Date(year, month - 2, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month, 1));
  };

  // 달력 생성
  const getDaysInMonth = () => {
    const firstDay = new Date(year, month - 1, 1).getDay();
    const daysInMonth = new Date(year, month, 0).getDate();
    const days: (number | null)[] = [];

    // 첫 주의 빈 칸
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    // 날짜
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }

    return days;
  };

  const days = getDaysInMonth();
  const today = getTodayString();
  const weekdays = ['일', '월', '화', '수', '목', '금', '토'];

  const getDateString = (day: number): string => {
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const getDayClass = (day: number | null): string => {
    if (day === null) return 'calendar-day calendar-day-empty invisible';

    const dateStr = getDateString(day);
    const log = logs[dateStr];
    const isToday = dateStr === today;
    const isPast = dateStr < today;

    let baseClass = 'calendar-day cursor-pointer hover:scale-110 transition-transform';

    if (isToday) {
      baseClass += ' calendar-day-today';
    }

    if (log) {
      if (log.done) {
        baseClass += ' calendar-day-done';
      } else {
        baseClass += ' calendar-day-missed';
      }
    } else if (isPast) {
      baseClass += ' calendar-day-empty';
    } else {
      baseClass += ' calendar-day-empty';
    }

    return baseClass;
  };

  const getDayContent = (day: number | null): string => {
    if (day === null) return '';

    const dateStr = getDateString(day);
    const log = logs[dateStr];

    if (log) {
      return log.done ? '✓' : 'z';
    }

    return String(day);
  };

  return (
    <div className="fixed inset-0 modal-overlay flex items-center justify-center p-4 z-50">
      <div className="retro-box p-4 w-full max-w-sm">
        {/* 헤더 */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={goToPrevMonth}
            className="pixel-btn text-xs px-3 py-2"
          >
            &lt;
          </button>
          <h2 className="text-sm text-[var(--primary)]">
            {year}.{String(month).padStart(2, '0')}
          </h2>
          <button
            onClick={goToNextMonth}
            className="pixel-btn text-xs px-3 py-2"
          >
            &gt;
          </button>
        </div>

        {/* 요일 헤더 */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekdays.map((day, index) => (
            <div
              key={day}
              className={`text-center text-[8px] py-1 ${
                index === 0 ? 'text-red-400' : index === 6 ? 'text-blue-400' : 'text-gray-400'
              }`}
            >
              {day}
            </div>
          ))}
        </div>

        {/* 날짜 그리드 */}
        {loading ? (
          <div className="text-center py-8 text-xs text-gray-500">Loading...</div>
        ) : (
          <div className="grid grid-cols-7 gap-1">
            {days.map((day, index) => (
              <div
                key={index}
                className={getDayClass(day)}
                onClick={() => {
                  if (day !== null) {
                    const dateStr = getDateString(day);
                    onDateClick(dateStr, logs[dateStr]);
                  }
                }}
              >
                {getDayContent(day)}
              </div>
            ))}
          </div>
        )}

        {/* 범례 */}
        <div className="flex justify-center gap-4 mt-4 text-[8px]">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 calendar-day-done" />
            <span>운동함</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 calendar-day-missed" />
            <span>쉬는날</span>
          </div>
        </div>

        {/* 닫기 버튼 */}
        <button
          onClick={onClose}
          className="pixel-btn pixel-btn-secondary w-full mt-4 text-xs"
        >
          닫기
        </button>
      </div>
    </div>
  );
}
