'use client';

import React from 'react';

interface LoadingOverlayProps {
  message?: string;
  subMessage?: string;
}

export default function LoadingOverlay({
  message = 'AI가 캐릭터를 생성하고 있어요...',
  subMessage = '잠시만 기다려주세요 (약 3-5초)',
}: LoadingOverlayProps) {
  return (
    <div className="fixed inset-0 modal-overlay flex items-center justify-center z-50">
      <div className="retro-box p-8 text-center max-w-sm mx-4">
        {/* 로딩 애니메이션 */}
        <div className="mb-6">
          <div className="relative w-24 h-24 mx-auto">
            {/* 외곽 회전 링 */}
            <div
              className="absolute inset-0 border-4 border-[var(--primary)] border-t-transparent rounded-full"
              style={{ animation: 'spin 1s linear infinite' }}
            />
            {/* 내부 회전 링 */}
            <div
              className="absolute inset-2 border-4 border-[var(--accent)] border-b-transparent rounded-full"
              style={{ animation: 'spin 1.5s linear infinite reverse' }}
            />
            {/* 중앙 아이콘 */}
            <div className="absolute inset-0 flex items-center justify-center text-3xl">
              ✨
            </div>
          </div>
        </div>

        {/* 메시지 */}
        <p className="text-sm text-[var(--primary)] mb-2 neon-text">{message}</p>
        <p className="text-[8px] text-gray-500">{subMessage}</p>

        {/* 로딩 도트 애니메이션 */}
        <div className="flex justify-center gap-2 mt-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2 h-2 bg-[var(--primary)] rounded-full"
              style={{
                animation: 'bounce 1s ease-in-out infinite',
                animationDelay: `${i * 0.2}s`,
              }}
            />
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes bounce {
          0%,
          100% {
            transform: translateY(0);
            opacity: 0.5;
          }
          50% {
            transform: translateY(-8px);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
