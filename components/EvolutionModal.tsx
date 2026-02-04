'use client';

import React, { useState } from 'react';
import CharacterView from './CharacterView';
import PixelButton from './PixelButton';
import { getStageByGeneration } from '@/lib/characters';
import { CharacterDNA } from '@/lib/ai/dna';
import { saveCharacterImage, getCharacterImage, getImageUrl, revokeImageUrl } from '@/lib/db';

interface EvolutionModalProps {
  fromGeneration: number;
  toGeneration: number;
  characterName: string;
  dna?: CharacterDNA;      // v2.0: DNA 정보
  visitorId?: string;      // v2.0: 방문자 ID
  onComplete: (newImageUrl?: string) => void;
}

type EvolutionPhase = 'ready' | 'generating' | 'evolving' | 'complete';

export default function EvolutionModal({
  fromGeneration,
  toGeneration,
  characterName,
  dna,
  visitorId,
  onComplete,
}: EvolutionModalProps) {
  const [phase, setPhase] = useState<EvolutionPhase>('ready');
  const [showNewCharacter, setShowNewCharacter] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState<string | null>(null);
  const [generationError, setGenerationError] = useState(false);

  const fromStage = getStageByGeneration(fromGeneration);
  const toStage = getStageByGeneration(toGeneration);

  // Base64를 Blob으로 변환
  const base64ToBlob = (base64: string, mimeType: string): Blob => {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  };

  const startEvolution = async () => {
    setPhase('generating');
    setGenerationError(false);

    try {
      // v2.0: AI 이미지 생성 API 호출
      if (dna && visitorId) {
        // 이미 해당 스테이지 이미지가 있는지 확인
        const existingImage = await getCharacterImage(visitorId, toGeneration);

        if (existingImage) {
          // 기존 이미지 사용
          const url = getImageUrl(existingImage.imageBlob);
          setNewImageUrl(url);
        } else {
          // 새 이미지 생성
          const response = await fetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              stage: toGeneration,
              dna,
              visitorId,
              previousStage: fromGeneration,
            }),
          });

          if (!response.ok) {
            throw new Error('Evolution image generation failed');
          }

          const result = await response.json();

          if (result.imageBase64) {
            const imageBlob = base64ToBlob(result.imageBase64, 'image/png');
            await saveCharacterImage(visitorId, toGeneration, imageBlob);
            const url = getImageUrl(imageBlob);
            setNewImageUrl(url);
          }
        }
      }

      // 진화 애니메이션 시작
      setPhase('evolving');

      setTimeout(() => {
        setShowNewCharacter(true);
      }, 1500);

      setTimeout(() => {
        setPhase('complete');
      }, 2500);
    } catch (error) {
      console.error('Evolution failed:', error);
      setGenerationError(true);

      // 에러 시에도 진화 진행 (기본 이미지로)
      setPhase('evolving');

      setTimeout(() => {
        setShowNewCharacter(true);
      }, 1500);

      setTimeout(() => {
        setPhase('complete');
      }, 2500);
    }
  };

  // 컴포넌트 언마운트 시 URL 정리
  const handleComplete = () => {
    if (newImageUrl) {
      revokeImageUrl(newImageUrl);
    }
    onComplete(newImageUrl || undefined);
  };

  return (
    <div className="fixed inset-0 modal-overlay flex items-center justify-center p-4 z-50">
      <div className="retro-box p-6 w-full max-w-sm text-center">
        {phase === 'ready' && (
          <>
            <h2 className="text-sm text-[var(--secondary)] mb-2 evolution-badge">
              🎉 진화 가능! 🎉
            </h2>
            <p className="text-[10px] text-gray-400 mb-6">
              {characterName}이(가) 진화할 준비가 됐어요!
            </p>

            <div className="mb-6">
              <CharacterView
                generation={fromGeneration}
                name={fromStage.name}
                animation="shake"
                size="medium"
                visitorId={visitorId}
              />
            </div>

            <div className="mb-6">
              <p className="text-[10px] text-gray-400">
                {fromStage.name} → {toStage.name}
              </p>
            </div>

            <div className="flex gap-3">
              <PixelButton
                variant="secondary"
                onClick={handleComplete}
                className="flex-1 text-[10px]"
              >
                나중에
              </PixelButton>
              <PixelButton onClick={startEvolution} className="flex-1 text-[10px]">
                진화하기!
              </PixelButton>
            </div>
          </>
        )}

        {phase === 'generating' && (
          <>
            <h2 className="text-sm text-[var(--primary)] mb-6 neon-text">
              진화 준비 중...
            </h2>

            <div className="mb-6 relative h-40 flex items-center justify-center">
              <div className="relative w-24 h-24 mx-auto">
                <div
                  className="absolute inset-0 border-4 border-[var(--primary)] border-t-transparent rounded-full"
                  style={{ animation: 'spin 1s linear infinite' }}
                />
                <div
                  className="absolute inset-2 border-4 border-[var(--accent)] border-b-transparent rounded-full"
                  style={{ animation: 'spin 1.5s linear infinite reverse' }}
                />
                <div className="absolute inset-0 flex items-center justify-center text-3xl">
                  ✨
                </div>
              </div>
            </div>

            <p className="text-[10px] text-gray-400">
              🧬 AI가 진화 이미지를 생성하고 있어요...
            </p>

            <style jsx>{`
              @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
            `}</style>
          </>
        )}

        {phase === 'evolving' && (
          <>
            <h2 className="text-sm text-[var(--primary)] mb-6 neon-text">
              진화 중...
            </h2>

            <div className="mb-6 relative h-40 flex items-center justify-center">
              {!showNewCharacter ? (
                <div className="character-evolve">
                  <CharacterView
                    generation={fromGeneration}
                    name=""
                    animation="evolve"
                    size="medium"
                    visitorId={visitorId}
                  />
                </div>
              ) : (
                <div className="animate-bounce">
                  <CharacterView
                    generation={toGeneration}
                    name=""
                    animation="none"
                    size="medium"
                    imageUrl={newImageUrl || undefined}
                    visitorId={visitorId}
                  />
                </div>
              )}
            </div>

            <p className="text-[10px] text-gray-400">
              ✨ 무언가 일어나고 있어요... ✨
            </p>
          </>
        )}

        {phase === 'complete' && (
          <>
            <h2 className="text-sm text-[var(--primary)] mb-2 neon-text">
              🎊 진화 완료! 🎊
            </h2>
            <p className="text-[10px] text-gray-400 mb-6">
              {characterName}이(가) 진화했어요!
            </p>

            {generationError && (
              <p className="text-[8px] text-[var(--accent)] mb-2">
                (AI 이미지 생성 실패, 기본 이미지 사용)
              </p>
            )}

            <div className="mb-4">
              <CharacterView
                generation={toGeneration}
                name={toStage.name}
                animation="breathe"
                size="large"
                imageUrl={newImageUrl || undefined}
                visitorId={visitorId}
              />
            </div>

            <div className="bg-[var(--surface)] border-2 border-[var(--border)] p-4 mb-6">
              <p className="text-[10px] text-[var(--primary)] mb-2">
                {toStage.name}
              </p>
              <p className="text-[8px] text-gray-400">
                {toStage.description}
              </p>
            </div>

            <PixelButton onClick={handleComplete} className="w-full text-[10px]">
              확인
            </PixelButton>
          </>
        )}
      </div>
    </div>
  );
}
