/**
 * FitGotchi 프롬프트 시스템 v2.2
 *
 * 속성(Element) + 진화단계(Stage) + DNA + 진화경로(EvolutionPath) 기반 캐릭터 생성 프롬프트
 */

import { EvolutionPath, EVOLUTION_PATH_INFO, checkHybridPath, EvolutionState } from './evolutionSystem';

// ============================================
// 타입 정의
// ============================================

export type ElementType = 'dark' | 'holy' | 'fire' | 'water' | 'grass' | 'wind';

export type EyeShape = 'round' | 'almond' | 'cat' | 'wide';
export type BodyPattern = 'spots' | 'stripes' | 'gradient' | 'solid';
export type Accessory = 'horns' | 'ears' | 'antenna' | 'fins' | 'none';
export type Mood = 'happy' | 'sleepy' | 'excited' | 'calm';

export interface PromptVariables {
  // 속성 (유저 선택 or 랜덤)
  element: ElementType;

  // 진화 단계 (자동)
  stage: 1 | 2 | 3 | 4 | 5;

  // DNA 기반 변수
  primaryHue: number;        // 0-360 HSL hue
  eyeShape: EyeShape;
  pattern: BodyPattern;
  accessory: Accessory;

  // 선택적 변수
  mood?: Mood;

  // v2.2: 진화 경로 (Stage 3 이상에서 적용)
  evolutionPath?: EvolutionPath;
  evolutionState?: EvolutionState;
}

// ============================================
// 속성(Element) 정의
// ============================================

export const ELEMENT_INFO: Record<ElementType, {
  name: string;
  nameKo: string;
  emoji: string;
  description: string;
}> = {
  dark: {
    name: 'Dark',
    nameKo: '어둠',
    emoji: '🌑',
    description: '신비롭고 강력한 어둠의 기운',
  },
  holy: {
    name: 'Holy',
    nameKo: '성',
    emoji: '✨',
    description: '신성하고 순수한 빛의 기운',
  },
  fire: {
    name: 'Fire',
    nameKo: '불',
    emoji: '🔥',
    description: '뜨겁고 열정적인 화염의 기운',
  },
  water: {
    name: 'Water',
    nameKo: '물',
    emoji: '💧',
    description: '차분하고 유연한 물의 기운',
  },
  grass: {
    name: 'Grass',
    nameKo: '풀',
    emoji: '🌿',
    description: '생명력 넘치는 자연의 기운',
  },
  wind: {
    name: 'Wind',
    nameKo: '바람',
    emoji: '💨',
    description: '자유롭고 빠른 바람의 기운',
  },
};

const ELEMENT_PROMPTS: Record<ElementType, {
  colors: string;
  effect: string;
  material: string;
  background: string;
}> = {
  dark: {
    colors: 'pale white luminescent body with deep purple accents, bright magenta glowing eyes',
    effect: 'bioluminescent glow, eerie ethereal atmosphere, floating dark particles',
    material: 'smooth glossy porcelain-like skin, ethereal translucent edges',
    background: 'dark void background with subtle purple mist',
  },
  holy: {
    colors: 'radiant golden-white body with sky blue accents, warm golden glowing eyes',
    effect: 'divine holy aura, soft heavenly radiance, floating light particles',
    material: 'pristine smooth skin with gentle inner luminescence',
    background: 'soft gradient from white to pale gold, ethereal clouds',
  },
  fire: {
    colors: 'deep crimson red body with orange and yellow accents, fierce orange glowing eyes',
    effect: 'ember particles floating around, subtle heat shimmer, inner fire glow',
    material: 'smooth skin with magma-crack patterns showing inner fire',
    background: 'dark smoky background with ember particles',
  },
  water: {
    colors: 'translucent aqua blue body with cyan highlights, serene teal glowing eyes',
    effect: 'water droplets floating around, bubble particles, gentle ripple effects',
    material: 'smooth wet reflective skin, fluid translucent edges',
    background: 'deep ocean blue gradient background with caustic light patterns',
  },
  grass: {
    colors: 'vibrant green body with earthy brown accents, warm yellow-green glowing eyes',
    effect: 'floating leaves and pollen particles, subtle nature energy',
    material: 'soft velvety skin with moss-like texture patches',
    background: 'forest shadow background with dappled sunlight',
  },
  wind: {
    colors: 'ethereal silver-white body with mint green accents, pale ice-blue glowing eyes',
    effect: 'wind trails and swirls, floating feathers, wispy cloud elements',
    material: 'smooth feathery skin, wispy ethereal semi-transparent edges',
    background: 'open sky background with soft clouds',
  },
};

// ============================================
// 진화 단계(Stage) 정의
// ============================================

const STAGE_PROMPTS: Record<number, {
  form: string;
  ratio: string;
  size: string;
  features: string;
  cutenessLevel: string;
}> = {
  1: {
    form: 'mystical egg shape, perfectly oval',
    ratio: '',
    size: 'small, palm-sized',
    features: 'smooth shell surface, small cracks with inner glow seeping through, subtle pulse of life',
    cutenessLevel: 'mysterious and adorable',
  },
  2: {
    form: 'tiny baby creature, extremely chibi proportions',
    ratio: 'extremely large head, 1:1 head to body ratio, huge head tiny body',
    size: 'very small, adorable baby',
    features: 'enormous round curious eyes taking up most of face, tiny button nose, small happy smile showing no teeth, stubby tiny limbs, short fluffy tail, chubby cheeks',
    cutenessLevel: 'maximum cuteness, kawaii, irresistibly adorable',
  },
  3: {
    form: 'young child creature, cute chibi proportions',
    ratio: 'large head, 1:1.2 head to body ratio',
    size: 'small, young child sized',
    features: 'big expressive sparkling eyes, small cute nose, friendly gentle smile, developing slender limbs, growing tail with small features, round soft face',
    cutenessLevel: 'very cute, charming, endearing',
  },
  4: {
    form: 'adolescent creature, balanced cute proportions',
    ratio: 'medium-large head, 1:1.5 head to body ratio',
    size: 'medium, teenager sized',
    features: 'confident bright eyes, defined features, cool slight smile, athletic limbs, prominent tail with developed features, refined face shape',
    cutenessLevel: 'cute but cool, appealing',
  },
  5: {
    form: 'fully evolved majestic creature, elegant proportions',
    ratio: 'proportionate head, 1:2 head to body ratio',
    size: 'large, impressive presence',
    features: 'wise powerful glowing eyes, sharp defined features, confident grin with subtle sharp teeth, strong elegant limbs, magnificent flowing tail, regal face',
    cutenessLevel: 'beautiful, majestic, awe-inspiring',
  },
};

// ============================================
// 구도 강제 (MVP - 모핑 호환성)
// ============================================

const COMPOSITION_PROMPT = `
COMPOSITION (STRICT - DO NOT DEVIATE):
- Perfectly centered in frame
- Front-facing symmetrical pose
- Solid single-color dark background (no patterns, no gradients in background)
- Full body visible from head to tail/bottom
- Character fills exactly 70% of the frame
- Square 1:1 aspect ratio
- No ground, no shadow, floating in space
- No other objects or characters
- Clean simple composition for easy animation
`;

// ============================================
// 귀여움(Cuteness) 베이스 정의
// ============================================

const CUTENESS_BASE = `
CUTENESS REQUIREMENTS:
- Round soft face shape
- Big expressive shiny eyes with highlights
- Soft rounded features, no sharp angles on face
- Friendly approachable expression
- Endearing character design
- Appealing to all ages
`;

// ============================================
// DNA 변수 적용
// ============================================

function getPatternDescription(pattern: BodyPattern): string {
  switch (pattern) {
    case 'spots': return 'scattered circular spot markings on body';
    case 'stripes': return 'elegant stripe patterns across body';
    case 'gradient': return 'smooth color gradient from light to dark';
    case 'solid': return 'clean solid color throughout';
  }
}

function getAccessoryDescription(accessory: Accessory): string {
  switch (accessory) {
    case 'horns': return 'small cute rounded horns on head';
    case 'ears': return 'large fluffy pointed ears';
    case 'antenna': return 'small glowing antenna on forehead';
    case 'fins': return 'delicate fin-like protrusions on head';
    case 'none': return '';
  }
}

function getEyeShapeDescription(eyeShape: EyeShape): string {
  switch (eyeShape) {
    case 'round': return 'perfectly round large eyes';
    case 'almond': return 'elegant almond-shaped eyes';
    case 'cat': return 'cute cat-like vertical pupil eyes';
    case 'wide': return 'extra wide innocent eyes';
  }
}

// ============================================
// 진화 경로(Evolution Path) 프롬프트
// ============================================

function getEvolutionPathPrompt(
  evolutionPath: EvolutionPath | undefined,
  evolutionState: EvolutionState | undefined,
  stage: number
): string {
  // Stage 3 이상에서만 진화 경로 적용
  if (stage < 3 || !evolutionPath || evolutionPath === 'balanced') {
    return '';
  }

  const pathInfo = EVOLUTION_PATH_INFO[evolutionPath];
  if (!pathInfo) return '';

  // 하이브리드 경로 체크
  let hybridPrompt = '';
  if (evolutionState) {
    const hybrid = checkHybridPath(evolutionState.attributes);
    if (hybrid) {
      hybridPrompt = `
HYBRID EVOLUTION - ${hybrid.name} (${hybrid.nameKo}):
${hybrid.description}
Additional traits: ${hybrid.promptKeywords.join(', ')}
`;
    }
  }

  // 스테이지에 따른 강도 조절
  const intensity = stage === 3 ? 'subtle hints of' : stage === 4 ? 'developing' : 'fully manifested';

  return `
EVOLUTION PATH - ${pathInfo.name} (${pathInfo.nameKo}):
${pathInfo.description}
Show ${intensity} these traits:
- ${pathInfo.visualTraits.join('\n- ')}
Style keywords: ${pathInfo.promptKeywords.join(', ')}
${hybridPrompt}
`;
}

// ============================================
// 메인 프롬프트 생성 함수
// ============================================

export function generatePrompt(vars: PromptVariables): string {
  const element = ELEMENT_PROMPTS[vars.element];
  const stage = STAGE_PROMPTS[vars.stage];

  const accessoryDesc = getAccessoryDescription(vars.accessory);
  const evolutionPathPrompt = getEvolutionPathPrompt(
    vars.evolutionPath,
    vars.evolutionState,
    vars.stage
  );

  // Stage 1 (알)은 특별 처리
  if (vars.stage === 1) {
    return `
Create a high-quality digital painting of a mystical creature egg.

EGG APPEARANCE:
${stage.form}
${stage.size}
${stage.features}
Shell color: ${element.colors.split(',')[0]}

EFFECTS:
${element.effect}

BACKGROUND:
${element.background}

${COMPOSITION_PROMPT}

STYLE:
High quality digital fantasy art, soft rendering, magical atmosphere,
professional illustration, ambient lighting, vibrant yet harmonious colors
`.trim();
  }

  return `
Create a high-quality digital painting of an adorable fantasy creature mascot.

CHARACTER FORM:
${stage.form}
${stage.size}
${stage.cutenessLevel}

PROPORTIONS (STRICT):
${stage.ratio}
${CUTENESS_BASE}

FACIAL FEATURES:
${getEyeShapeDescription(vars.eyeShape)}
${stage.features}

BODY APPEARANCE:
${element.colors}
${getPatternDescription(vars.pattern)}
${accessoryDesc ? accessoryDesc + ',' : ''}

MATERIAL & TEXTURE:
${element.material}

EFFECTS & ATMOSPHERE:
${element.effect}
${evolutionPathPrompt}

BACKGROUND:
${element.background}

${COMPOSITION_PROMPT}

STYLE:
High quality digital fantasy art, semi-realistic creature design,
soft ambient lighting, vibrant harmonious colors,
professional illustration suitable for mobile game,
appealing character design, polished finish
`.trim();
}

// ============================================
// 진화용 편집 프롬프트 생성
// ============================================

export function generateEvolutionPrompt(
  vars: PromptVariables,
  fromStage: number
): string {
  const toStage = vars.stage;
  const element = ELEMENT_PROMPTS[vars.element];
  const stage = STAGE_PROMPTS[toStage];
  const evolutionPathPrompt = getEvolutionPathPrompt(
    vars.evolutionPath,
    vars.evolutionState,
    toStage
  );

  if (fromStage === 1 && toStage === 2) {
    // 알에서 부화
    return `
Transform this egg into a newly hatched baby creature.
The egg is cracking open and a tiny adorable creature emerges.

THE HATCHED CREATURE:
${stage.form}
${stage.ratio}
${stage.features}
${CUTENESS_BASE}

Keep the same color scheme: ${element.colors}
Keep the same magical effects: ${element.effect}

${COMPOSITION_PROMPT}
`.trim();
  }

  // Stage 3 이상에서 진화 경로 반영
  const pathSection = evolutionPathPrompt ? `
EVOLUTION PATH INFLUENCE:
${evolutionPathPrompt}
` : '';

  return `
Evolve this creature to its next growth stage while maintaining its identity.

EVOLUTION CHANGES:
- Previous: Stage ${fromStage}
- New: Stage ${toStage} - ${stage.form}

NEW PROPORTIONS:
${stage.ratio}

NEW FEATURES:
${stage.features}
${stage.cutenessLevel}
${pathSection}

MAINTAIN:
- Same creature identity and recognizable features
- Same color scheme: ${element.colors}
- Same magical effects: ${element.effect}
- Same ${vars.pattern} pattern
- Same eye characteristics

${COMPOSITION_PROMPT}
`.trim();
}

// ============================================
// 랜덤 속성 선택
// ============================================

export function getRandomElement(): ElementType {
  const elements: ElementType[] = ['dark', 'holy', 'fire', 'water', 'grass', 'wind'];
  return elements[Math.floor(Math.random() * elements.length)];
}

// ============================================
// 간단 프롬프트 (테스트용)
// ============================================

export function generateSimplePrompt(element: ElementType, stage: number): string {
  const elem = ELEMENT_PROMPTS[element];
  const stg = STAGE_PROMPTS[stage];

  if (stage === 1) {
    return `Mystical glowing egg, ${elem.colors.split(',')[0]}, ${elem.effect}, centered, dark background, digital art`;
  }

  const ratio = stg.ratio || 'balanced proportions';
  return `Adorable fantasy creature, ${stg.form}, ${ratio}, ${elem.colors}, ${elem.effect}, big cute eyes, centered composition, dark background, high quality digital art`;
}
