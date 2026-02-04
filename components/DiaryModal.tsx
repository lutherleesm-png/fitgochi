'use client';

import React from 'react';
import { DailyLog } from '@/lib/db';
import PixelButton from './PixelButton';

interface DiaryModalProps {
  date: string;
  log?: DailyLog;
  onClose: () => void;
  onEdit: () => void;
}

export default function DiaryModal({ date, log, onClose, onEdit }: DiaryModalProps) {
  const formatDate = (dateStr: string): string => {
    const [y, m, d] = dateStr.split('-');
    const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
    const dateObj = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
    const dayName = dayNames[dateObj.getDay()];
    return `${y}년 ${parseInt(m)}월 ${parseInt(d)}일 (${dayName})`;
  };

  return (
    <div className="fixed inset-0 modal-overlay flex items-center justify-center p-4 z-50">
      <div className="retro-box p-6 w-full max-w-sm">
        {/* 헤더 */}
        <h2 className="text-sm text-center text-[var(--primary)] mb-4">
          {formatDate(date)}
        </h2>

        {/* 운동 상태 */}
        <div className="text-center mb-6">
          {log ? (
            <>
              <div className="text-4xl mb-2">
                {log.done ? '💪' : '😴'}
              </div>
              <p
                className={`text-xs ${
                  log.done ? 'text-[var(--primary)]' : 'text-gray-400'
                }`}
              >
                {log.done ? '운동 완료!' : '휴식'}
              </p>
            </>
          ) : (
            <>
              <div className="text-4xl mb-2">📝</div>
              <p className="text-xs text-gray-400">기록 없음</p>
            </>
          )}
        </div>

        {/* 일기 내용 */}
        {log?.diary && (
          <div className="mb-6">
            <p className="text-[10px] text-gray-400 mb-2">메모</p>
            <div className="bg-[var(--surface)] border-4 border-[var(--border)] p-4 min-h-[80px]">
              <p className="text-xs whitespace-pre-wrap leading-relaxed">
                {log.diary}
              </p>
            </div>
          </div>
        )}

        {/* 일기가 없는 경우 */}
        {log && !log.diary && (
          <div className="mb-6 text-center">
            <p className="text-[10px] text-gray-500">메모가 없습니다</p>
          </div>
        )}

        {/* 기록이 없는 경우 */}
        {!log && (
          <div className="mb-6 text-center">
            <p className="text-[10px] text-gray-500">
              아직 기록이 없어요.
              <br />
              기록을 추가해보세요!
            </p>
          </div>
        )}

        {/* 버튼 */}
        <div className="flex gap-3">
          <PixelButton
            variant="secondary"
            onClick={onClose}
            className="flex-1 text-[10px]"
          >
            닫기
          </PixelButton>
          <PixelButton onClick={onEdit} className="flex-1 text-[10px]">
            {log ? '수정' : '기록하기'}
          </PixelButton>
        </div>
      </div>
    </div>
  );
}
