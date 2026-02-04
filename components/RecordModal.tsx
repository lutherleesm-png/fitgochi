'use client';

import React, { useState, useEffect } from 'react';
import { saveLog, getLogByDate, getTodayString, DailyLog } from '@/lib/db';
import PixelButton from './PixelButton';

interface RecordModalProps {
  onClose: () => void;
  onSave: (done: boolean) => void;
  date?: string;
}

export default function RecordModal({ onClose, onSave, date }: RecordModalProps) {
  const targetDate = date || getTodayString();
  const [done, setDone] = useState<boolean | null>(null);
  const [diary, setDiary] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchLog = async () => {
      try {
        const existingLog = await getLogByDate(targetDate);
        if (existingLog) {
          setDone(existingLog.done);
          setDiary(existingLog.diary);
        }
      } catch (error) {
        console.error('Failed to fetch log:', error);
      }
      setLoading(false);
    };

    fetchLog();
  }, [targetDate]);

  const handleSave = async () => {
    if (done === null) return;

    setSaving(true);
    try {
      const log: DailyLog = {
        date: targetDate,
        done,
        diary,
      };
      await saveLog(log);
      onSave(done);
    } catch (error) {
      console.error('Failed to save log:', error);
    }
    setSaving(false);
  };

  const formatDate = (dateStr: string): string => {
    const [y, m, d] = dateStr.split('-');
    return `${y}년 ${parseInt(m)}월 ${parseInt(d)}일`;
  };

  const isToday = targetDate === getTodayString();

  if (loading) {
    return (
      <div className="fixed inset-0 modal-overlay flex items-center justify-center z-50">
        <div className="retro-box p-6">
          <p className="text-xs">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 modal-overlay flex items-center justify-center p-4 z-50">
      <div className="retro-box p-6 w-full max-w-sm">
        {/* 헤더 */}
        <h2 className="text-sm text-center text-[var(--primary)] mb-1">
          {isToday ? '오늘의 기록' : '기록 수정'}
        </h2>
        <p className="text-[10px] text-center text-gray-400 mb-6">
          {formatDate(targetDate)}
        </p>

        {/* 운동 여부 선택 */}
        <div className="mb-6">
          <p className="text-[10px] text-gray-400 mb-3 text-center">
            오늘 운동했나요?
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => setDone(true)}
              className={`px-6 py-4 text-2xl border-4 transition-all ${
                done === true
                  ? 'bg-[var(--primary)] border-green-400 text-black scale-110'
                  : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--primary)]'
              }`}
            >
              💪
            </button>
            <button
              onClick={() => setDone(false)}
              className={`px-6 py-4 text-2xl border-4 transition-all ${
                done === false
                  ? 'bg-gray-600 border-gray-400 scale-110'
                  : 'bg-[var(--surface)] border-[var(--border)] hover:border-gray-400'
              }`}
            >
              😴
            </button>
          </div>
          <p className="text-[8px] text-center mt-2 text-gray-500">
            {done === true && '오늘도 화이팅! 💪'}
            {done === false && '푹 쉬는 것도 중요해요 😊'}
          </p>
        </div>

        {/* 일기 */}
        <div className="mb-6">
          <label className="text-[10px] text-gray-400 block mb-2">
            오늘 하루 메모 (선택)
          </label>
          <textarea
            value={diary}
            onChange={(e) => setDiary(e.target.value)}
            placeholder="오늘 무엇을 했나요?"
            className="w-full h-24 p-3 bg-[var(--surface)] border-4 border-[var(--border)] text-xs resize-none focus:border-[var(--primary)] outline-none"
            style={{ fontFamily: 'inherit' }}
          />
        </div>

        {/* 버튼 */}
        <div className="flex gap-3">
          <PixelButton
            variant="secondary"
            onClick={onClose}
            className="flex-1 text-[10px]"
          >
            취소
          </PixelButton>
          <PixelButton
            onClick={handleSave}
            disabled={done === null || saving}
            className="flex-1 text-[10px]"
          >
            {saving ? '저장중...' : '저장'}
          </PixelButton>
        </div>
      </div>
    </div>
  );
}
