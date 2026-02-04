/**
 * FitGotchi Evolution Track System v2.2
 *
 * 일상 활동 기반 진화 트랙 시스템
 * - LLM이 활동을 해석하여 속성(Attribute) 반영
 * - 누적 속성에 따라 진화 방향(Evolution Path) 결정
 */

// ============================================
// 타입 정의
// ============================================

/**
 * 활동 카테고리
 */
export type ActivityCategory =
  | 'cardio'      // 달리기, 수영, 자전거
  | 'strength'    // 웨이트, 푸쉬업, 스쿼트
  | 'mindfulness' // 명상, 요가, 스트레칭
  | 'learning'    // 독서, 공부, 강의
  | 'creative'    // 그림, 음악, 글쓰기
  | 'social_good' // 봉사, 기부, 도움
  | 'social'      // 모임, 대화, 협업
  | 'nature'      // 등산, 산책, 캠핑
  | 'other';      // 기타

/**
 * 진화 속성 (4대 카테고리 × 3개씩 = 12개 속성)
 */
export type Attribute =
  // Physical (육체적)
  | 'strength'    // 힘
  | 'agility'     // 민첩
  | 'endurance'   // 지구력
  // Mental (정신적)
  | 'wisdom'      // 지혜
  | 'focus'       // 집중력
  | 'creativity'  // 창의력
  // Social (사회적)
  | 'charisma'    // 카리스마
  | 'empathy'     // 공감력
  | 'leadership'  // 리더십
  // Spiritual (영적)
  | 'virtue'      // 덕
  | 'harmony'     // 조화
  | 'mysticism';  // 신비

/**
 * 진화 경로
 */
export type EvolutionPath =
  | 'warrior'    // 전사 - Strength + Endurance 우세
  | 'swift'      // 질풍 - Agility 우세
  | 'sage'       // 현자 - Wisdom + Focus 우세
  | 'artist'     // 예술가 - Creativity 우세
  | 'guardian'   // 수호자 - Virtue + Empathy 우세
  | 'spirit'     // 정령 - Harmony + Mysticism 우세
  | 'leader'     // 지도자 - Charisma + Leadership 우세
  | 'balanced';  // 균형 - 고르게 발전

/**
 * 활동 강도
 */
export type ActivityIntensity = 'low' | 'medium' | 'high';

/**
 * 파싱된 활동
 */
export interface ParsedActivity {
  category: ActivityCategory;
  description: string;
  duration?: number;           // 분 단위
  intensity?: ActivityIntensity;
}

/**
 * 활동 로그
 */
export interface ActivityLog {
  id: string;                  // auto-generated
  date: string;                // "2026-02-04" 형식
  rawInput: string;            // 사용자 원본 입력
  parsedActivities: ParsedActivity[];
  attributeGains: Partial<Record<Attribute, number>>;
  createdAt: string;
}

/**
 * 진화 상태
 */
export interface EvolutionState {
  attributes: Record<Attribute, number>;  // 누적 포인트
  dominantPath: EvolutionPath;            // 현재 우세 경로
  pathHistory: EvolutionPath[];           // 진화 시점마다 기록
  lastUpdated: string;
}

// ============================================
// 속성 정보
// ============================================

export const ATTRIBUTE_INFO: Record<Attribute, {
  name: string;
  nameKo: string;
  emoji: string;
  category: 'physical' | 'mental' | 'social' | 'spiritual';
  description: string;
}> = {
  // Physical
  strength: {
    name: 'Strength',
    nameKo: '힘',
    emoji: '💪',
    category: 'physical',
    description: '육체적 힘과 파워',
  },
  agility: {
    name: 'Agility',
    nameKo: '민첩',
    emoji: '⚡',
    category: 'physical',
    description: '빠름과 민첩성',
  },
  endurance: {
    name: 'Endurance',
    nameKo: '지구력',
    emoji: '🏃',
    category: 'physical',
    description: '오래 버티는 체력',
  },
  // Mental
  wisdom: {
    name: 'Wisdom',
    nameKo: '지혜',
    emoji: '📚',
    category: 'mental',
    description: '지식과 통찰력',
  },
  focus: {
    name: 'Focus',
    nameKo: '집중',
    emoji: '🎯',
    category: 'mental',
    description: '집중력과 명료함',
  },
  creativity: {
    name: 'Creativity',
    nameKo: '창의',
    emoji: '🎨',
    category: 'mental',
    description: '창의적 사고력',
  },
  // Social
  charisma: {
    name: 'Charisma',
    nameKo: '매력',
    emoji: '✨',
    category: 'social',
    description: '사람을 끌어당기는 매력',
  },
  empathy: {
    name: 'Empathy',
    nameKo: '공감',
    emoji: '💕',
    category: 'social',
    description: '타인에 대한 공감 능력',
  },
  leadership: {
    name: 'Leadership',
    nameKo: '리더십',
    emoji: '👑',
    category: 'social',
    description: '이끄는 능력',
  },
  // Spiritual
  virtue: {
    name: 'Virtue',
    nameKo: '덕',
    emoji: '😇',
    category: 'spiritual',
    description: '선함과 도덕성',
  },
  harmony: {
    name: 'Harmony',
    nameKo: '조화',
    emoji: '☯️',
    category: 'spiritual',
    description: '자연과의 조화',
  },
  mysticism: {
    name: 'Mysticism',
    nameKo: '신비',
    emoji: '🔮',
    category: 'spiritual',
    description: '신비로운 영적 힘',
  },
};

// ============================================
// 활동 카테고리 → 속성 매핑
// ============================================

export const ACTIVITY_ATTRIBUTE_MAP: Record<ActivityCategory, Partial<Record<Attribute, number>>> = {
  cardio: {
    agility: 2,
    endurance: 2,
  },
  strength: {
    strength: 3,
    endurance: 1,
  },
  mindfulness: {
    focus: 2,
    harmony: 2,
  },
  learning: {
    wisdom: 3,
    focus: 1,
  },
  creative: {
    creativity: 3,
    mysticism: 1,
  },
  social_good: {
    virtue: 3,
    empathy: 2,
  },
  social: {
    charisma: 2,
    leadership: 2,
  },
  nature: {
    harmony: 2,
    endurance: 1,
    mysticism: 1,
  },
  other: {
    // 기본 보너스 없음
  },
};

// ============================================
// 진화 경로 정보
// ============================================

export const EVOLUTION_PATH_INFO: Record<EvolutionPath, {
  name: string;
  nameKo: string;
  emoji: string;
  description: string;
  requiredAttributes: Attribute[];
  visualTraits: string[];
  promptKeywords: string[];
}> = {
  warrior: {
    name: 'Warrior',
    nameKo: '전사',
    emoji: '⚔️',
    description: '강인한 육체와 불굴의 의지를 가진 전사',
    requiredAttributes: ['strength', 'endurance'],
    visualTraits: ['muscular build', 'armor patterns', 'determined eyes', 'battle scars'],
    promptKeywords: ['muscular', 'armored patterns', 'fierce gaze', 'powerful stance', 'warrior spirit'],
  },
  swift: {
    name: 'Swift',
    nameKo: '질풍',
    emoji: '💨',
    description: '바람처럼 빠르고 날렵한 모습',
    requiredAttributes: ['agility'],
    visualTraits: ['sleek body', 'feather/wing elements', 'wind trails', 'streamlined form'],
    promptKeywords: ['sleek', 'aerodynamic', 'feathered details', 'wind motion lines', 'graceful agility'],
  },
  sage: {
    name: 'Sage',
    nameKo: '현자',
    emoji: '📖',
    description: '지혜와 지식으로 빛나는 현자',
    requiredAttributes: ['wisdom', 'focus'],
    visualTraits: ['large forehead', 'glasses/books', 'glowing wise eyes', 'scroll patterns'],
    promptKeywords: ['wise expression', 'scholarly accessories', 'glowing intellect', 'ancient symbols', 'serene wisdom'],
  },
  artist: {
    name: 'Artist',
    nameKo: '예술가',
    emoji: '🎭',
    description: '창의력이 넘치는 예술적 존재',
    requiredAttributes: ['creativity'],
    visualTraits: ['rainbow patterns', 'brush/instrument', 'expressive pose', 'colorful aura'],
    promptKeywords: ['vibrant colors', 'creative patterns', 'artistic flair', 'expressive features', 'imaginative design'],
  },
  guardian: {
    name: 'Guardian',
    nameKo: '수호자',
    emoji: '🛡️',
    description: '선함으로 빛나는 수호자',
    requiredAttributes: ['virtue', 'empathy'],
    visualTraits: ['halo/wings', 'golden glow', 'protective stance', 'warm aura'],
    promptKeywords: ['angelic features', 'protective aura', 'warm glow', 'gentle strength', 'holy radiance'],
  },
  spirit: {
    name: 'Spirit',
    nameKo: '정령',
    emoji: '🌿',
    description: '자연과 하나된 정령',
    requiredAttributes: ['harmony', 'mysticism'],
    visualTraits: ['translucent', 'nature elements', 'meditation pose', 'floating particles'],
    promptKeywords: ['ethereal', 'nature-infused', 'mystical glow', 'floating serenely', 'elemental essence'],
  },
  leader: {
    name: 'Leader',
    nameKo: '지도자',
    emoji: '👑',
    description: '카리스마 넘치는 지도자',
    requiredAttributes: ['charisma', 'leadership'],
    visualTraits: ['crown/emblem', 'proud stance', 'commanding eyes', 'regal accessories'],
    promptKeywords: ['regal bearing', 'crown details', 'commanding presence', 'charismatic aura', 'noble features'],
  },
  balanced: {
    name: 'Balanced',
    nameKo: '균형',
    emoji: '☯️',
    description: '모든 면에서 조화를 이룬 존재',
    requiredAttributes: [],
    visualTraits: ['yin-yang patterns', 'harmonious colors', 'peaceful expression', 'balanced form'],
    promptKeywords: ['harmonious design', 'balanced proportions', 'zen-like calm', 'unified elements', 'perfect equilibrium'],
  },
};

// ============================================
// 하이브리드 진화 경로 (조합)
// ============================================

export interface HybridPath {
  name: string;
  nameKo: string;
  emoji: string;
  description: string;
  components: [EvolutionPath, EvolutionPath];
  promptKeywords: string[];
}

export const HYBRID_PATHS: HybridPath[] = [
  {
    name: 'Battle Scholar',
    nameKo: '전략가',
    emoji: '📜⚔️',
    description: '힘과 지혜를 겸비한 전략가',
    components: ['warrior', 'sage'],
    promptKeywords: ['strategic warrior', 'armored scholar', 'tactical genius', 'wise fighter'],
  },
  {
    name: 'Wind Dancer',
    nameKo: '무용수',
    emoji: '💨🎭',
    description: '바람처럼 우아한 무용수',
    components: ['swift', 'artist'],
    promptKeywords: ['graceful dancer', 'flowing movements', 'artistic agility', 'wind ballet'],
  },
  {
    name: 'Forest Keeper',
    nameKo: '숲의 수호자',
    emoji: '🌿🛡️',
    description: '자연을 지키는 수호정령',
    components: ['guardian', 'spirit'],
    promptKeywords: ['nature guardian', 'forest protector', 'living wood', 'ancient keeper'],
  },
  {
    name: 'Mystic Sage',
    nameKo: '마법현자',
    emoji: '📖🔮',
    description: '마법과 지식의 경지에 오른 현자',
    components: ['sage', 'spirit'],
    promptKeywords: ['mystical scholar', 'arcane wisdom', 'ethereal knowledge', 'cosmic sage'],
  },
  {
    name: 'Champion',
    nameKo: '챔피언',
    emoji: '⚔️👑',
    description: '힘과 카리스마를 모두 갖춘 챔피언',
    components: ['warrior', 'leader'],
    promptKeywords: ['heroic champion', 'noble warrior', 'crowned fighter', 'legendary hero'],
  },
];

// ============================================
// 유틸리티 함수
// ============================================

/**
 * 초기 진화 상태 생성
 */
export function createInitialEvolutionState(): EvolutionState {
  const attributes: Record<Attribute, number> = {
    strength: 0,
    agility: 0,
    endurance: 0,
    wisdom: 0,
    focus: 0,
    creativity: 0,
    charisma: 0,
    empathy: 0,
    leadership: 0,
    virtue: 0,
    harmony: 0,
    mysticism: 0,
  };

  return {
    attributes,
    dominantPath: 'balanced',
    pathHistory: [],
    lastUpdated: new Date().toISOString(),
  };
}

/**
 * 활동으로 속성 포인트 계산
 */
export function calculateAttributeGains(
  activities: ParsedActivity[]
): Partial<Record<Attribute, number>> {
  const gains: Partial<Record<Attribute, number>> = {};

  for (const activity of activities) {
    const baseGains = ACTIVITY_ATTRIBUTE_MAP[activity.category];

    // 강도에 따른 배수
    let multiplier = 1;
    if (activity.intensity === 'medium') multiplier = 1.5;
    if (activity.intensity === 'high') multiplier = 2;

    // 시간에 따른 보너스 (30분 기준)
    if (activity.duration) {
      multiplier *= Math.min(activity.duration / 30, 2); // 최대 2배
    }

    for (const [attr, value] of Object.entries(baseGains)) {
      const attribute = attr as Attribute;
      const gain = Math.round((value || 0) * multiplier);
      gains[attribute] = (gains[attribute] || 0) + gain;
    }
  }

  return gains;
}

/**
 * 속성 누적 업데이트
 */
export function updateEvolutionState(
  state: EvolutionState,
  gains: Partial<Record<Attribute, number>>
): EvolutionState {
  const newAttributes = { ...state.attributes };

  for (const [attr, value] of Object.entries(gains)) {
    const attribute = attr as Attribute;
    newAttributes[attribute] = (newAttributes[attribute] || 0) + (value || 0);
  }

  const dominantPath = calculateDominantPath(newAttributes);

  return {
    ...state,
    attributes: newAttributes,
    dominantPath,
    lastUpdated: new Date().toISOString(),
  };
}

/**
 * 우세 진화 경로 계산
 */
export function calculateDominantPath(
  attributes: Record<Attribute, number>
): EvolutionPath {
  // 각 경로별 점수 계산
  const pathScores: Record<EvolutionPath, number> = {
    warrior: attributes.strength * 2 + attributes.endurance,
    swift: attributes.agility * 3,
    sage: attributes.wisdom * 2 + attributes.focus,
    artist: attributes.creativity * 3,
    guardian: attributes.virtue * 2 + attributes.empathy,
    spirit: attributes.harmony * 2 + attributes.mysticism,
    leader: attributes.charisma * 2 + attributes.leadership,
    balanced: 0,
  };

  // 최고 점수 경로 찾기
  let maxPath: EvolutionPath = 'balanced';
  let maxScore = 0;
  let secondMaxScore = 0;

  for (const [path, score] of Object.entries(pathScores)) {
    if (path === 'balanced') continue;
    if (score > maxScore) {
      secondMaxScore = maxScore;
      maxScore = score;
      maxPath = path as EvolutionPath;
    } else if (score > secondMaxScore) {
      secondMaxScore = score;
    }
  }

  // 차이가 크지 않으면 balanced
  if (maxScore < 10 || (maxScore - secondMaxScore) < 5) {
    return 'balanced';
  }

  return maxPath;
}

/**
 * 하이브리드 경로 확인
 */
export function checkHybridPath(
  attributes: Record<Attribute, number>
): HybridPath | null {
  const pathScores: Record<EvolutionPath, number> = {
    warrior: attributes.strength * 2 + attributes.endurance,
    swift: attributes.agility * 3,
    sage: attributes.wisdom * 2 + attributes.focus,
    artist: attributes.creativity * 3,
    guardian: attributes.virtue * 2 + attributes.empathy,
    spirit: attributes.harmony * 2 + attributes.mysticism,
    leader: attributes.charisma * 2 + attributes.leadership,
    balanced: 0,
  };

  // 상위 2개 경로 찾기
  const sortedPaths = Object.entries(pathScores)
    .filter(([path]) => path !== 'balanced')
    .sort((a, b) => b[1] - a[1]);

  if (sortedPaths.length < 2) return null;

  const [first, second] = sortedPaths;
  const [path1, score1] = first;
  const [path2, score2] = second;

  // 두 경로가 모두 충분히 높고 비슷해야 함
  if (score1 >= 15 && score2 >= 15 && (score1 - score2) < 5) {
    // 하이브리드 조합 찾기
    for (const hybrid of HYBRID_PATHS) {
      const [c1, c2] = hybrid.components;
      if (
        (path1 === c1 && path2 === c2) ||
        (path1 === c2 && path2 === c1)
      ) {
        return hybrid;
      }
    }
  }

  return null;
}

/**
 * 속성 요약 (카테고리별)
 */
export function getAttributeSummary(
  attributes: Record<Attribute, number>
): Record<'physical' | 'mental' | 'social' | 'spiritual', number> {
  return {
    physical: attributes.strength + attributes.agility + attributes.endurance,
    mental: attributes.wisdom + attributes.focus + attributes.creativity,
    social: attributes.charisma + attributes.empathy + attributes.leadership,
    spiritual: attributes.virtue + attributes.harmony + attributes.mysticism,
  };
}

/**
 * 상위 속성 N개 반환
 */
export function getTopAttributes(
  attributes: Record<Attribute, number>,
  count: number = 3
): { attribute: Attribute; value: number }[] {
  return Object.entries(attributes)
    .map(([attr, value]) => ({ attribute: attr as Attribute, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, count);
}

// ============================================
// LLM 파싱용 프롬프트 생성
// ============================================

/**
 * 활동 해석을 위한 LLM 시스템 프롬프트
 */
export const ACTIVITY_PARSER_SYSTEM_PROMPT = `
You are an activity parser for a fitness/lifestyle app.
Parse the user's daily activity description into structured categories.

Categories:
- cardio: Running, swimming, cycling, aerobic exercise
- strength: Weight training, push-ups, squats, resistance training
- mindfulness: Meditation, yoga, stretching, breathing exercises
- learning: Reading, studying, taking courses, lectures
- creative: Drawing, music, writing, crafting
- social_good: Volunteering, donating, helping others
- social: Meetings, conversations, collaboration, networking
- nature: Hiking, walking, camping, gardening
- other: Anything that doesn't fit above

For each activity, estimate:
- duration: in minutes (if mentioned or can be reasonably estimated)
- intensity: low/medium/high

Response format (JSON):
{
  "activities": [
    {
      "category": "cardio",
      "description": "30 minute morning run",
      "duration": 30,
      "intensity": "medium"
    }
  ]
}

Parse the user's input below:
`;

/**
 * 활동 파싱 결과 타입
 */
export interface ActivityParseResult {
  activities: ParsedActivity[];
}
