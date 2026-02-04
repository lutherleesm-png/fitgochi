'use client';

import React, { useState, useEffect, useCallback } from 'react';
import CharacterView from '@/components/CharacterView';
import Calendar from '@/components/Calendar';
import RecordModal from '@/components/RecordModal';
import DiaryModal from '@/components/DiaryModal';
import EvolutionModal from '@/components/EvolutionModal';
import PixelButton from '@/components/PixelButton';
import LoadingOverlay from '@/components/LoadingOverlay';
import {
  getCurrentPet,
  savePet,
  getWorkoutCount,
  getTotalWorkoutCount,
  saveCharacterImage,
  DailyLog,
  CurrentPet,
} from '@/lib/db';
import {
  getRandomName,
  canEvolve,
  getNextStage,
  getStageByGeneration,
} from '@/lib/characters';
import { generateDNA, CharacterDNA } from '@/lib/ai/dna';
import { ElementType, ELEMENT_INFO } from '@/lib/ai/promptSystem';
import ElementSelector from '@/components/ElementSelector';

type Screen = 'loading' | 'create' | 'home';
type Modal = 'none' | 'record' | 'calendar' | 'diary' | 'evolution';

// 고유 방문자 ID 생성/조회
function getVisitorId(): string {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem('fitgochi_visitor_id');
  if (!id) {
    id = `visitor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('fitgochi_visitor_id', id);
  }
  return id;
}

export default function Home() {
  // 화면 상태
  const [screen, setScreen] = useState<Screen>('loading');
  const [modal, setModal] = useState<Modal>('none');

  // 캐릭터 상태
  const [pet, setPet] = useState<CurrentPet | null>(null);
  const [characterAnimation, setCharacterAnimation] = useState<
    'breathe' | 'jump' | 'evolve' | 'shake' | 'none'
  >('breathe');

  // 진화 관련 상태
  const [workoutCount, setWorkoutCount] = useState(0);
  const [totalWorkouts, setTotalWorkouts] = useState(0);
  const [canEvolveNow, setCanEvolveNow] = useState(false);

  // 캘린더/일기 관련 상태
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedLog, setSelectedLog] = useState<DailyLog | undefined>(undefined);

  // 캐릭터 생성 폼
  const [newPetName, setNewPetName] = useState('');
  const [selectedElement, setSelectedElement] = useState<ElementType | null>(null);

  // v2.0: AI 이미지 생성 상태
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingMessage, setGeneratingMessage] = useState('');
  const [visitorId, setVisitorId] = useState<string>('');

  // 통계 갱신
  const refreshStats = useCallback(async () => {
    const count = await getWorkoutCount();
    const total = await getTotalWorkoutCount();
    setWorkoutCount(count);
    setTotalWorkouts(total);

    const currentPet = await getCurrentPet();
    if (currentPet) {
      setPet(currentPet);
      const evolutionPossible = canEvolve(currentPet.generation, count);
      setCanEvolveNow(evolutionPossible);
    }
  }, []);

  // 초기 로딩
  useEffect(() => {
    const init = async () => {
      try {
        // v2.0: visitorId 초기화
        const vid = getVisitorId();
        setVisitorId(vid);

        const existingPet = await getCurrentPet();
        if (existingPet) {
          setPet(existingPet);
          await refreshStats();
          setScreen('home');
        } else {
          setNewPetName(getRandomName());
          setScreen('create');
        }
      } catch (error) {
        console.error('Failed to initialize:', error);
        setNewPetName(getRandomName());
        setScreen('create');
      }
    };

    init();
  }, [refreshStats]);

  // 캐릭터 생성 (v2.1: AI 이미지 생성 + 속성 선택 포함)
  const handleCreatePet = async () => {
    const name = newPetName.trim() || getRandomName();
    const createdAt = new Date().toISOString();
    const vid = visitorId || getVisitorId();

    // DNA 생성 (선택된 속성 포함)
    const dna: CharacterDNA = generateDNA(vid, createdAt, {
      element: selectedElement || undefined,
    });

    // 로딩 표시
    setIsGenerating(true);
    setGeneratingMessage('AI가 캐릭터를 생성하고 있어요...');

    try {
      // AI 이미지 생성 API 호출
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stage: 1,
          dna,
          visitorId: vid,
        }),
      });

      if (!response.ok) {
        throw new Error('Image generation failed');
      }

      const result = await response.json();

      // 이미지를 IndexedDB에 저장
      if (result.imageBase64) {
        const imageBlob = base64ToBlob(result.imageBase64, 'image/png');
        await saveCharacterImage(vid, 1, imageBlob);
      }

      // 캐릭터 저장
      const newPet: Omit<CurrentPet, 'id'> = {
        name,
        generation: 1,
        createdAt,
        dna,
        visitorId: vid,
      };

      await savePet(newPet);
      setPet({ ...newPet, id: 'current' });
      setScreen('home');
    } catch (error) {
      console.error('Failed to generate character:', error);
      // 실패 시 기본 캐릭터로 생성
      const newPet: Omit<CurrentPet, 'id'> = {
        name,
        generation: 1,
        createdAt,
        dna,
        visitorId: vid,
      };
      await savePet(newPet);
      setPet({ ...newPet, id: 'current' });
      setScreen('home');
    } finally {
      setIsGenerating(false);
    }
  };

  // Base64를 Blob으로 변환하는 헬퍼 함수
  function base64ToBlob(base64: string, mimeType: string): Blob {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  }

  // 기록 저장 후 처리
  const handleRecordSave = async (done: boolean) => {
    setModal('none');

    if (done) {
      // 기뻐하는 애니메이션
      setCharacterAnimation('jump');
      setTimeout(() => setCharacterAnimation('breathe'), 600);
    }

    await refreshStats();
  };

  // 캘린더 날짜 클릭
  const handleDateClick = (date: string, log?: DailyLog) => {
    setSelectedDate(date);
    setSelectedLog(log);
    setModal('diary');
  };

  // 일기에서 수정 버튼 클릭
  const handleDiaryEdit = () => {
    setModal('record');
  };

  // 진화 완료 (v2.0: AI 진화 이미지 생성)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleEvolutionComplete = async (_newImageUrl?: string) => {
    if (!pet) return;

    const nextStage = getNextStage(pet.generation);
    if (!nextStage) {
      setModal('none');
      return;
    }

    // 진화 처리
    const evolvedPet: Omit<CurrentPet, 'id'> = {
      ...pet,
      generation: nextStage.generation,
      lastEvolvedAt: new Date().toISOString(),
    };

    await savePet(evolvedPet);
    setPet({ ...evolvedPet, id: 'current' });
    setModal('none');
    await refreshStats();
  };

  // 로딩 화면
  if (screen === 'loading') {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-sm text-[var(--primary)] neon-text animate-pulse">
            Loading...
          </p>
        </div>
      </main>
    );
  }

  // 캐릭터 생성 화면
  if (screen === 'create') {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="retro-box p-6 w-full max-w-sm max-h-[90vh] overflow-y-auto">
          <h1 className="text-lg text-center text-[var(--primary)] mb-2 neon-text">
            FitGotchi
          </h1>
          <p className="text-[10px] text-center text-gray-400 mb-6">
            나만의 AI 운동 파트너를 만들어보세요!
          </p>

          {/* 알 미리보기 + 선택된 속성 표시 */}
          <div className="flex justify-center mb-4 relative">
            <CharacterView generation={1} name="???" animation="breathe" size="medium" />
            {selectedElement && (
              <div className="absolute -top-2 -right-2 text-2xl">
                {ELEMENT_INFO[selectedElement].emoji}
              </div>
            )}
          </div>

          {/* 속성 선택 */}
          <div className="mb-4">
            <ElementSelector
              selected={selectedElement}
              onSelect={setSelectedElement}
            />
          </div>

          {/* 이름 입력 */}
          <div className="mb-4">
            <label className="text-[10px] text-gray-400 block mb-2">
              캐릭터 이름
            </label>
            <input
              type="text"
              value={newPetName}
              onChange={(e) => setNewPetName(e.target.value)}
              placeholder="이름을 입력하세요"
              className="w-full p-3 bg-[var(--surface)] border-4 border-[var(--border)] text-sm focus:border-[var(--primary)] outline-none"
              style={{ fontFamily: 'inherit' }}
              maxLength={10}
            />
            <button
              onClick={() => setNewPetName(getRandomName())}
              className="text-[8px] text-[var(--accent)] mt-2 hover:underline"
            >
              🎲 랜덤 이름
            </button>
          </div>

          {/* 생성 버튼 */}
          <PixelButton onClick={handleCreatePet} className="w-full">
            {selectedElement ? `${ELEMENT_INFO[selectedElement].emoji} 시작하기!` : '시작하기!'}
          </PixelButton>
        </div>
      </main>
    );
  }

  // 홈 화면
  const currentStage = pet ? getStageByGeneration(pet.generation) : null;
  const nextStage = pet ? getNextStage(pet.generation) : null;

  return (
    <main className="min-h-screen flex flex-col">
      {/* 진화 가능 알림 */}
      {canEvolveNow && (
        <button
          onClick={() => setModal('evolution')}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-40 px-4 py-2 bg-[var(--secondary)] text-black text-[10px] evolution-badge"
        >
          ⚡ 진화 가능! ⚡
        </button>
      )}

      {/* 캐릭터 영역 (상단 60%) */}
      <section className="flex-[6] flex flex-col items-center justify-center p-6 relative">
        {/* 배경 효과 */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a1a2e] to-[#16213e]" />

        {/* 캐릭터 */}
        <div className="relative z-10">
          {pet && (
            <CharacterView
              generation={pet.generation}
              name={pet.name}
              animation={characterAnimation}
              size="large"
              visitorId={pet.visitorId || visitorId}
            />
          )}
        </div>

        {/* 상태 정보 */}
        <div className="relative z-10 mt-6 text-center">
          {currentStage && (
            <p className="text-[8px] text-gray-500 mb-2">
              {currentStage.description}
            </p>
          )}
          <div className="flex gap-4 justify-center text-[10px]">
            <div className="retro-box px-3 py-2">
              <span className="text-gray-400">총 운동</span>
              <span className="text-[var(--primary)] ml-2">{totalWorkouts}회</span>
            </div>
            {nextStage && (
              <div className="retro-box px-3 py-2">
                <span className="text-gray-400">진화까지</span>
                <span className="text-[var(--accent)] ml-2">
                  {Math.max(0, nextStage.requiredWorkouts - workoutCount)}회
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 컨트롤 패널 (하단 40%) */}
      <section className="flex-[4] bg-[var(--surface)] border-t-4 border-[var(--border)] p-6">
        <div className="max-w-sm mx-auto h-full flex flex-col justify-center gap-4">
          <PixelButton onClick={() => setModal('record')} className="w-full">
            📝 기록하기
          </PixelButton>
          <PixelButton
            variant="secondary"
            onClick={() => setModal('calendar')}
            className="w-full"
          >
            📅 달력 보기
          </PixelButton>
        </div>
      </section>

      {/* 모달들 */}
      {modal === 'record' && (
        <RecordModal
          date={selectedDate || undefined}
          onClose={() => {
            setModal('none');
            setSelectedDate(null);
          }}
          onSave={handleRecordSave}
        />
      )}

      {modal === 'calendar' && (
        <Calendar
          onDateClick={handleDateClick}
          onClose={() => setModal('none')}
        />
      )}

      {modal === 'diary' && selectedDate && (
        <DiaryModal
          date={selectedDate}
          log={selectedLog}
          onClose={() => {
            setModal('none');
            setSelectedDate(null);
            setSelectedLog(undefined);
          }}
          onEdit={handleDiaryEdit}
        />
      )}

      {modal === 'evolution' && pet && nextStage && (
        <EvolutionModal
          fromGeneration={pet.generation}
          toGeneration={nextStage.generation}
          characterName={pet.name}
          dna={pet.dna}
          visitorId={pet.visitorId || visitorId}
          onComplete={handleEvolutionComplete}
        />
      )}

      {/* v2.0: AI 이미지 생성 로딩 오버레이 */}
      {isGenerating && (
        <LoadingOverlay
          message={generatingMessage}
          subMessage="잠시만 기다려주세요 (약 3-5초)"
        />
      )}
    </main>
  );
}
