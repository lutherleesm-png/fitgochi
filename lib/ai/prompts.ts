// Gemini 이미지 생성용 프롬프트 템플릿
import { CharacterDNA, STAGE_TRAITS, getDNAColor } from './dna';

// 공통 구도 요구사항
const COMPOSITION_BASE = `COMPOSITION: Centered, full view, transparent background (PNG), front-facing.
Character should be centered both horizontally and vertically.
Bottom of character at 15% from bottom edge.
No text, no watermarks, no signatures.
Clean, game-ready asset style.`;

// 스타일 기본값
const STYLE_BASE = `Style: Kawaii, chibi proportions, soft cel-shading, anime-inspired.
High quality, detailed but clean lines.
Suitable for mobile game character.`;

// 눈 모양 설명
const EYE_DESCRIPTIONS: Record<string, string> = {
  'round-sparkle': 'perfectly round eyes with bright sparkle highlights, cute and expressive',
  'oval-shine': 'slightly oval eyes with a soft shine, gentle expression',
  'dot-cute': 'simple dot eyes like classic characters, minimalist but adorable',
  'star-eyes': 'eyes with subtle star-shaped highlights, magical feeling',
  'heart-eyes': 'eyes with heart-shaped pupils or reflections, loving expression',
};

// 시그니처 패턴 설명
const PATTERN_DESCRIPTIONS: Record<string, string> = {
  star: 'a small star-shaped marking',
  heart: 'a small heart-shaped marking',
  diamond: 'a small diamond-shaped marking',
  crescent: 'a small crescent moon marking',
  clover: 'a small four-leaf clover marking',
};

// 위치 설명
const POSITION_DESCRIPTIONS: Record<string, string> = {
  forehead: 'on the forehead, centered above the eyes',
  cheek: 'on one cheek, like a cute birthmark',
  chest: 'on the chest/belly area, like a special emblem',
};

// Stage 1: 알 (Egg)
export function getStage1Prompt(dna: CharacterDNA): string {
  const color = getDNAColor(dna, 1);
  const traits = STAGE_TRAITS[1];

  return `${COMPOSITION_BASE}
Character occupies ${traits.frameOccupancy}% of frame height.

Create a mysterious, magical egg character:
- Shape: Perfect oval/egg shape, smooth glossy surface
- Primary color: ${color} - soft pastel tone
- Subtle magical glow effect around the edges (same hue family)
- A faint ${dna.signaturePattern} pattern subtly visible through the translucent shell
- Two small closed eyes shown as simple curved lines (^^) suggesting peaceful sleep
- Tiny pink blush marks on the "cheeks" area of the egg
- Slight shimmer/sparkle effects on the surface
- The egg should look alive and breathing, not static

${STYLE_BASE}
Mood: Peaceful, mysterious, full of potential, magical dormancy.
Think: Tamagotchi egg meets magical creature egg.`;
}

// Stage 2: 아기핏 (Baby)
export function getStage2Prompt(dna: CharacterDNA): string {
  const color = getDNAColor(dna, 2);
  const traits = STAGE_TRAITS[2];

  return `${COMPOSITION_BASE}
Character occupies ${traits.frameOccupancy}% of frame height.

Create an adorable baby blob creature that just hatched:
- Head to body ratio: ${traits.headToBodyRatio} (head equals body size)
- Shape: ${traits.roundness}% rounded, absolutely no sharp edges, like a soft marshmallow
- Eyes: Large ${EYE_DESCRIPTIONS[dna.eyeShape]}
  - Eye color: ${dna.eyeColor}
  - Eyes take up 40% of face width
  - Sparkling highlights in each eye
- Signature marking: ${PATTERN_DESCRIPTIONS[dna.signaturePattern]} ${POSITION_DESCRIPTIONS[dna.signaturePosition]}
- Primary body color: ${color}
- Tiny stub limbs (barely visible round bumps for arms/legs)
- Rosy cheeks with soft pink circular blush marks
- Small happy mouth, simple curved line

${STYLE_BASE}
Mood: Innocent, curious, needs protection, just discovered the world.
Think: Baby Kirby meets Slime from Dragon Quest.`;
}

// Stage 3: 소년핏 (Child)
export function getStage3Prompt(dna: CharacterDNA): string {
  const color = getDNAColor(dna, 3);
  const traits = STAGE_TRAITS[3];

  return `${COMPOSITION_BASE}
Character occupies ${traits.frameOccupancy}% of frame height.

Create a growing child creature, more developed but still cute:
- Head to body ratio: ${traits.headToBodyRatio} (body slightly bigger than head now)
- Shape: ${traits.roundness}% rounded, starting to show some definition
- Eyes: ${EYE_DESCRIPTIONS[dna.eyeShape]}
  - Eye color: ${dna.eyeColor}
  - Eyes slightly smaller proportionally than baby stage
  - Determined, energetic expression
- Signature marking: ${PATTERN_DESCRIPTIONS[dna.signaturePattern]} ${POSITION_DESCRIPTIONS[dna.signaturePosition]} - slightly more visible now
- Primary body color: ${color}
- Visible small arms and legs, stubby but functional
- Accessory: A simple sporty headband in a complementary color
- Slight blush marks, smaller than baby stage
- Confident small smile

${STYLE_BASE}
Mood: Energetic, playful, growing stronger, ready to exercise.
Think: Young Pokemon evolution, eager to train.`;
}

// Stage 4: 청년핏 (Teen/Young Adult)
export function getStage4Prompt(dna: CharacterDNA): string {
  const color = getDNAColor(dna, 4);
  const traits = STAGE_TRAITS[4];

  return `${COMPOSITION_BASE}
Character occupies ${traits.frameOccupancy}% of frame height.

Create a strong young adult creature, athletic and confident:
- Head to body ratio: ${traits.headToBodyRatio} (athletic proportions)
- Shape: ${traits.roundness}% rounded, more defined muscles/form visible
- Eyes: ${EYE_DESCRIPTIONS[dna.eyeShape]}
  - Eye color: ${dna.eyeColor}
  - Confident, powerful gaze
  - Slight glow effect around eyes
- Signature marking: ${PATTERN_DESCRIPTIONS[dna.signaturePattern]} ${POSITION_DESCRIPTIONS[dna.signaturePosition]} - glowing subtly
- Primary body color: ${color}
- Well-defined arms and legs, showing strength
- Accessories:
  - Premium headband with a small star emblem
  - Optional: wristbands or athletic gear hints
- Expression: Determined smile, ready for challenges

${STYLE_BASE}
Mood: Confident, powerful, dedicated, almost at peak performance.
Think: Evolved Pokemon, fitness hero in training.`;
}

// Stage 5: 마스터핏 (Master)
export function getStage5Prompt(dna: CharacterDNA): string {
  const color = getDNAColor(dna, 5);
  const traits = STAGE_TRAITS[5];

  return `${COMPOSITION_BASE}
Character occupies ${traits.frameOccupancy}% of frame height.

Create a majestic master-level creature, the ultimate evolution:
- Head to body ratio: ${traits.headToBodyRatio} (heroic proportions)
- Shape: ${traits.roundness}% rounded core, ${100 - traits.roundness}% powerful/defined features
- Eyes: ${EYE_DESCRIPTIONS[dna.eyeShape]}
  - Eye color: ${dna.eyeColor} - NOW GLOWING with inner power
  - Wise yet kind expression
  - Visible energy emanating from eyes
- Signature marking: ${PATTERN_DESCRIPTIONS[dna.signaturePattern]} ${POSITION_DESCRIPTIONS[dna.signaturePosition]} - GLOWING BRIGHTLY like a badge of honor
- Primary body color: ${color}
- Powerful, well-proportioned body showing peak fitness
- Accessories:
  - Golden crown or halo element floating above head
  - Flowing energy aura around the body (same color family)
  - Optional: cape or flowing energy trails
- Subtle energy particles floating around the character
- Majestic pose, standing proud

${STYLE_BASE}
Mood: Accomplished, powerful yet kind, protector, fitness champion.
Think: Final evolution legendary Pokemon, fitness deity, cute but majestic.
The character should still be recognizable from its baby form - same DNA showing through.`;
}

// 단계에 따른 프롬프트 가져오기
export function getPromptForStage(stage: number, dna: CharacterDNA): string {
  switch (stage) {
    case 1:
      return getStage1Prompt(dna);
    case 2:
      return getStage2Prompt(dna);
    case 3:
      return getStage3Prompt(dna);
    case 4:
      return getStage4Prompt(dna);
    case 5:
      return getStage5Prompt(dna);
    default:
      return getStage1Prompt(dna);
  }
}

// 진화 시 이전 이미지 참조용 추가 프롬프트
export function getEvolutionReferencePrompt(fromStage: number, toStage: number): string {
  return `
IMPORTANT - EVOLUTION CONTEXT:
This character is evolving from Stage ${fromStage} to Stage ${toStage}.
The attached reference image shows the previous evolution stage.
MAINTAIN the same core identity:
- Same eye style and color
- Same signature marking pattern and position
- Same color family (hue)
- Character should be clearly recognizable as the "grown up" version

The evolution should feel natural, like watching a creature grow up while keeping its unique identity.`;
}

// 단계별 이름
export const STAGE_NAMES: Record<number, string> = {
  1: '알',
  2: '아기핏',
  3: '소년핏',
  4: '청년핏',
  5: '마스터핏',
};
