// 캐릭터 DNA 시스템
// 유저마다 고유한 캐릭터를 보장하면서, 진화 전체에 걸쳐 "같은 캐릭터"임을 인식할 수 있도록 함

import { ElementType, EyeShape as PromptEyeShape, BodyPattern, Accessory } from './promptSystem';

export interface CharacterDNA {
  // 불변 요소 - 진화해도 변하지 않음
  eyeShape: EyeShape;
  eyeColor: string;
  primaryHue: number; // 0-360 (HSL)
  signaturePattern: SignaturePattern;
  signaturePosition: SignaturePosition;
  seed: string;

  // v2.1: 속성 시스템
  element: ElementType;

  // v2.1: 프롬프트 시스템 연동
  promptEyeShape: PromptEyeShape;
  bodyPattern: BodyPattern;
  accessory: Accessory;
}

export type EyeShape = 'round-sparkle' | 'oval-shine' | 'dot-cute' | 'star-eyes' | 'heart-eyes';
export type SignaturePattern = 'star' | 'heart' | 'diamond' | 'crescent' | 'clover';
export type SignaturePosition = 'forehead' | 'cheek' | 'chest';

// 속성 목록
export const ELEMENTS: ElementType[] = ['dark', 'holy', 'fire', 'water', 'grass', 'wind'];

// 진화 단계별 가변 요소
export interface StageTraits {
  headToBodyRatio: string;
  saturation: number;
  roundness: number;
  accessories: string[];
  frameOccupancy: number; // 프레임의 몇 % 차지
}

export const STAGE_TRAITS: Record<number, StageTraits> = {
  1: {
    headToBodyRatio: '1:1',
    saturation: 40,
    roundness: 100,
    accessories: [],
    frameOccupancy: 60,
  },
  2: {
    headToBodyRatio: '1:1',
    saturation: 50,
    roundness: 100,
    accessories: [],
    frameOccupancy: 65,
  },
  3: {
    headToBodyRatio: '1:1.5',
    saturation: 60,
    roundness: 70,
    accessories: ['headband'],
    frameOccupancy: 70,
  },
  4: {
    headToBodyRatio: '1:2',
    saturation: 70,
    roundness: 50,
    accessories: ['headband', 'star-badge'],
    frameOccupancy: 75,
  },
  5: {
    headToBodyRatio: '1:2.5',
    saturation: 80,
    roundness: 30,
    accessories: ['crown', 'aura', 'cape'],
    frameOccupancy: 80,
  },
};

// DNA 옵션들
const EYE_SHAPES: EyeShape[] = ['round-sparkle', 'oval-shine', 'dot-cute', 'star-eyes', 'heart-eyes'];
const EYE_COLORS: string[] = ['#4A90D9', '#7ED321', '#F5A623', '#D0021B', '#9013FE', '#50E3C2'];
const SIGNATURE_PATTERNS: SignaturePattern[] = ['star', 'heart', 'diamond', 'crescent', 'clover'];
const SIGNATURE_POSITIONS: SignaturePosition[] = ['forehead', 'cheek', 'chest'];

// v2.1: 프롬프트 시스템용 옵션
const PROMPT_EYE_SHAPES: PromptEyeShape[] = ['round', 'almond', 'cat', 'wide'];
const BODY_PATTERNS: BodyPattern[] = ['spots', 'stripes', 'gradient', 'solid'];
const ACCESSORIES: Accessory[] = ['horns', 'ears', 'antenna', 'fins', 'none'];

// 간단한 해시 함수
function hashCode(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16).padStart(8, '0');
}

// 시드 기반 랜덤 생성기
class SeededRandom {
  private seed: number;

  constructor(seed: string) {
    this.seed = parseInt(seed, 16) || 12345;
  }

  next(): number {
    this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff;
    return this.seed / 0x7fffffff;
  }

  pick<T>(array: T[]): T {
    const index = Math.floor(this.next() * array.length);
    return array[index];
  }

  int(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }
}

// DNA 생성 옵션
export interface GenerateDNAOptions {
  element?: ElementType; // 유저가 선택한 속성 (없으면 랜덤)
}

// DNA 생성
export function generateDNA(
  userId: string,
  createdAt: string,
  options?: GenerateDNAOptions
): CharacterDNA {
  const seed = hashCode(`${userId}-${createdAt}`);
  const rng = new SeededRandom(seed);

  // 속성: 유저 선택 or 랜덤
  const element = options?.element || rng.pick(ELEMENTS);

  return {
    eyeShape: rng.pick(EYE_SHAPES),
    eyeColor: rng.pick(EYE_COLORS),
    primaryHue: rng.int(0, 360),
    signaturePattern: rng.pick(SIGNATURE_PATTERNS),
    signaturePosition: rng.pick(SIGNATURE_POSITIONS),
    seed,
    // v2.1: 속성 시스템
    element,
    // v2.1: 프롬프트 시스템
    promptEyeShape: rng.pick(PROMPT_EYE_SHAPES),
    bodyPattern: rng.pick(BODY_PATTERNS),
    accessory: rng.pick(ACCESSORIES),
  };
}

// 방문자 ID 생성 (localStorage 기반)
export function getOrCreateVisitorId(): string {
  if (typeof window === 'undefined') {
    return 'server-' + Date.now();
  }

  const key = 'fitgochi_visitor_id';
  let visitorId = localStorage.getItem(key);

  if (!visitorId) {
    visitorId = 'visitor_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
    localStorage.setItem(key, visitorId);
  }

  return visitorId;
}

// DNA에서 색상 생성
export function getDNAColor(dna: CharacterDNA, stage: number): string {
  const traits = STAGE_TRAITS[stage] || STAGE_TRAITS[1];
  return `hsl(${dna.primaryHue}, ${traits.saturation}%, 60%)`;
}

// DNA 정보를 읽기 쉬운 형태로 변환
export function describeDNA(dna: CharacterDNA): string {
  const eyeDescriptions: Record<EyeShape, string> = {
    'round-sparkle': '반짝이는 둥근 눈',
    'oval-shine': '빛나는 타원형 눈',
    'dot-cute': '귀여운 점 눈',
    'star-eyes': '별 모양 눈',
    'heart-eyes': '하트 눈',
  };

  const patternDescriptions: Record<SignaturePattern, string> = {
    star: '별',
    heart: '하트',
    diamond: '다이아몬드',
    crescent: '초승달',
    clover: '클로버',
  };

  const positionDescriptions: Record<SignaturePosition, string> = {
    forehead: '이마',
    cheek: '볼',
    chest: '가슴',
  };

  const elementDescriptions: Record<ElementType, string> = {
    dark: '어둠',
    holy: '성',
    fire: '불',
    water: '물',
    grass: '풀',
    wind: '바람',
  };

  const elementName = dna.element ? elementDescriptions[dna.element] : '무';

  return `${elementName} 속성의 ${eyeDescriptions[dna.eyeShape]}을 가진 캐릭터. ${positionDescriptions[dna.signaturePosition]}에 ${patternDescriptions[dna.signaturePattern]} 마크.`;
}

// DNA를 프롬프트 변수로 변환
export function dnaToPromptVariables(
  dna: CharacterDNA,
  stage: 1 | 2 | 3 | 4 | 5
): import('./promptSystem').PromptVariables {
  return {
    element: dna.element || 'dark',
    stage,
    primaryHue: dna.primaryHue,
    eyeShape: dna.promptEyeShape || 'round',
    pattern: dna.bodyPattern || 'solid',
    accessory: dna.accessory || 'none',
  };
}
