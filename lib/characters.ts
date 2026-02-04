// 캐릭터 진화 단계 정보
export interface CharacterStage {
  generation: number;
  name: string;
  description: string;
  requiredWorkouts: number; // 이 단계로 진화하기 위해 필요한 운동 횟수
}

export const CHARACTER_STAGES: CharacterStage[] = [
  {
    generation: 1,
    name: '알',
    description: '신비로운 알이에요. 무엇이 태어날까요?',
    requiredWorkouts: 0,
  },
  {
    generation: 2,
    name: '아기핏',
    description: '귀여운 아기가 태어났어요! 운동을 시작해볼까요?',
    requiredWorkouts: 3,
  },
  {
    generation: 3,
    name: '소년핏',
    description: '조금씩 성장하고 있어요! 계속 화이팅!',
    requiredWorkouts: 3,
  },
  {
    generation: 4,
    name: '청년핏',
    description: '멋지게 성장했어요! 이제 거의 완성형!',
    requiredWorkouts: 3,
  },
  {
    generation: 5,
    name: '마스터핏',
    description: '최종 진화! 당신은 진정한 피트니스 마스터!',
    requiredWorkouts: 3,
  },
];

export const getStageByGeneration = (generation: number): CharacterStage => {
  return CHARACTER_STAGES.find(s => s.generation === generation) || CHARACTER_STAGES[0];
};

export const getNextStage = (currentGeneration: number): CharacterStage | null => {
  if (currentGeneration >= 5) return null;
  return CHARACTER_STAGES.find(s => s.generation === currentGeneration + 1) || null;
};

export const canEvolve = (currentGeneration: number, workoutsSinceLastEvolution: number): boolean => {
  const nextStage = getNextStage(currentGeneration);
  if (!nextStage) return false;
  return workoutsSinceLastEvolution >= nextStage.requiredWorkouts;
};

// 기본 캐릭터 이름 목록
export const DEFAULT_NAMES = [
  '핏몽이', '운동이', '파이팅', '헬스', '강철이',
  '근육이', '튼튼이', '스포티', '액티브', '에너지'
];

export const getRandomName = (): string => {
  return DEFAULT_NAMES[Math.floor(Math.random() * DEFAULT_NAMES.length)];
};
