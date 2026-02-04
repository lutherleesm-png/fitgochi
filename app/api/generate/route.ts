import { NextRequest, NextResponse } from 'next/server';
import { generateCharacterImage } from '@/lib/ai/gemini';
import { CharacterDNA, dnaToPromptVariables } from '@/lib/ai/dna';
import {
  generatePrompt,
  generateEvolutionPrompt,
  ElementType,
} from '@/lib/ai/promptSystem';

// Gemini API 키 (환경 변수에서 가져옴)
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

export interface GenerateRequest {
  dna: CharacterDNA;
  stage: number;
  previousStage?: number;         // 진화 시 이전 단계
  previousImageBase64?: string;   // 진화 시 이전 이미지 참조
}

export interface GenerateResponse {
  success: boolean;
  imageBase64?: string;
  prompt?: string;  // 디버깅용
  error?: string;
}

export async function POST(request: NextRequest): Promise<NextResponse<GenerateResponse>> {
  try {
    const body: GenerateRequest = await request.json();
    const { dna, stage, previousStage, previousImageBase64 } = body;

    // 유효성 검사
    if (!stage || stage < 1 || stage > 5) {
      return NextResponse.json(
        { success: false, error: '잘못된 요청입니다.' },
        { status: 400 }
      );
    }

    // v2.1: 프롬프트 시스템으로 프롬프트 생성
    const promptVars = dna
      ? dnaToPromptVariables(dna, stage as 1 | 2 | 3 | 4 | 5)
      : {
          element: 'dark' as ElementType,
          stage: stage as 1 | 2 | 3 | 4 | 5,
          primaryHue: 280,
          eyeShape: 'round' as const,
          pattern: 'solid' as const,
          accessory: 'none' as const,
        };

    // 진화용 프롬프트 vs 신규 생성 프롬프트
    const prompt = previousStage
      ? generateEvolutionPrompt(promptVars, previousStage)
      : generatePrompt(promptVars);

    console.log('Generated prompt for stage', stage, ':', prompt.substring(0, 200) + '...');

    // API 키 확인
    if (!GEMINI_API_KEY) {
      // API 키가 없으면 모의 모드로 동작
      console.log('Gemini API key not found, using mock mode for stage:', stage);
      const element = dna?.element || 'dark';
      return NextResponse.json({
        success: true,
        imageBase64: await getMockImageBase64(stage, element),
        prompt: prompt.substring(0, 500), // 디버깅용
      });
    }

    // Gemini API로 이미지 생성
    const result = await generateCharacterImage(GEMINI_API_KEY, {
      dna,
      stage,
      previousImageBase64,
      customPrompt: prompt, // v2.1: 커스텀 프롬프트 전달
    });

    if (!result.success) {
      // 실패 시 모의 이미지 반환
      console.error('Image generation failed:', result.error);
      const element = dna?.element || 'dark';
      return NextResponse.json({
        success: true,
        imageBase64: await getMockImageBase64(stage, element),
        prompt: prompt.substring(0, 500),
      });
    }

    return NextResponse.json({
      success: true,
      imageBase64: result.imageBase64,
      prompt: prompt.substring(0, 500),
    });
  } catch (error) {
    console.error('Generate API error:', error);
    return NextResponse.json(
      { success: false, error: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

// 모의 모드용 이미지 (속성별 색상 적용)
async function getMockImageBase64(stage: number, element: ElementType): Promise<string> {
  const svgContent = getMockSVG(stage, element);
  const base64 = Buffer.from(svgContent).toString('base64');
  return base64;
}

// 속성별 색상 정의
const ELEMENT_COLORS: Record<ElementType, { primary: string; secondary: string; eye: string; bg: string }> = {
  dark: {
    primary: '#E8E0F0',    // 연한 보라빛 흰색
    secondary: '#9B59B6',  // 보라
    eye: '#FF00FF',        // 마젠타
    bg: '#1a1a2e',         // 어두운 배경
  },
  holy: {
    primary: '#FFF8DC',    // 크림색
    secondary: '#FFD700',  // 금색
    eye: '#87CEEB',        // 하늘색
    bg: '#2c2c54',
  },
  fire: {
    primary: '#FF6B6B',    // 빨강
    secondary: '#FF8C00',  // 오렌지
    eye: '#FFD93D',        // 노랑
    bg: '#2d1f1f',
  },
  water: {
    primary: '#74B9FF',    // 연한 파랑
    secondary: '#0984E3',  // 진한 파랑
    eye: '#00CED1',        // 청록
    bg: '#1a2634',
  },
  grass: {
    primary: '#A8E6CF',    // 연한 초록
    secondary: '#27AE60',  // 진한 초록
    eye: '#F1C40F',        // 노랑
    bg: '#1f2d1f',
  },
  wind: {
    primary: '#DFE6E9',    // 은빛 흰색
    secondary: '#81ECEC',  // 민트
    eye: '#74B9FF',        // 연한 파랑
    bg: '#2d3436',
  },
};

// 각 단계별 SVG (속성별 색상 적용)
function getMockSVG(stage: number, element: ElementType): string {
  const color = ELEMENT_COLORS[element] || ELEMENT_COLORS.dark;

  // Stage 1: 알
  if (stage === 1) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
      <rect fill="${color.bg}" width="512" height="512"/>
      <defs>
        <radialGradient id="eggGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${color.primary}" stop-opacity="1"/>
          <stop offset="100%" stop-color="${color.secondary}" stop-opacity="0.8"/>
        </radialGradient>
      </defs>
      <ellipse fill="url(#eggGlow)" cx="256" cy="280" rx="120" ry="150"/>
      <ellipse fill="${color.primary}" cx="200" cy="220" rx="30" ry="40" opacity="0.4"/>
      <path d="M 220 320 Q 256 340 292 320" stroke="${color.eye}" stroke-width="3" fill="none" opacity="0.6"/>
    </svg>`;
  }

  // Stage 2: 아기 (1:1 비율)
  if (stage === 2) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
      <rect fill="${color.bg}" width="512" height="512"/>
      <!-- 몸통 (작음) -->
      <ellipse fill="${color.primary}" cx="256" cy="340" rx="80" ry="60"/>
      <!-- 머리 (큼 - 1:1) -->
      <circle fill="${color.primary}" cx="256" cy="220" r="100"/>
      <!-- 큰 눈 -->
      <ellipse fill="#FFF" cx="216" cy="210" rx="35" ry="40"/>
      <ellipse fill="#FFF" cx="296" cy="210" rx="35" ry="40"/>
      <circle fill="${color.eye}" cx="216" cy="215" r="20"/>
      <circle fill="${color.eye}" cx="296" cy="215" r="20"/>
      <circle fill="#FFF" cx="208" cy="205" r="8"/>
      <circle fill="#FFF" cx="288" cy="205" r="8"/>
      <!-- 볼터치 -->
      <ellipse fill="#FFB6C1" cx="160" cy="250" rx="20" ry="15" opacity="0.6"/>
      <ellipse fill="#FFB6C1" cx="352" cy="250" rx="20" ry="15" opacity="0.6"/>
      <!-- 작은 미소 -->
      <path d="M 230 270 Q 256 290 282 270" stroke="#333" stroke-width="4" fill="none" stroke-linecap="round"/>
      <!-- 작은 팔다리 -->
      <ellipse fill="${color.secondary}" cx="170" cy="340" rx="25" ry="20"/>
      <ellipse fill="${color.secondary}" cx="342" cy="340" rx="25" ry="20"/>
    </svg>`;
  }

  // Stage 3: 소년 (1:1.2 비율)
  if (stage === 3) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
      <rect fill="${color.bg}" width="512" height="512"/>
      <!-- 몸통 -->
      <ellipse fill="${color.primary}" cx="256" cy="360" rx="90" ry="80"/>
      <!-- 머리 -->
      <circle fill="${color.primary}" cx="256" cy="200" r="100"/>
      <!-- 눈 -->
      <ellipse fill="#FFF" cx="216" cy="190" rx="30" ry="35"/>
      <ellipse fill="#FFF" cx="296" cy="190" rx="30" ry="35"/>
      <circle fill="${color.eye}" cx="216" cy="195" r="18"/>
      <circle fill="${color.eye}" cx="296" cy="195" r="18"/>
      <circle fill="#FFF" cx="210" cy="188" r="6"/>
      <circle fill="#FFF" cx="290" cy="188" r="6"/>
      <!-- 미소 -->
      <path d="M 220 240 Q 256 265 292 240" stroke="#333" stroke-width="4" fill="none" stroke-linecap="round"/>
      <!-- 팔 -->
      <ellipse fill="${color.secondary}" cx="150" cy="340" rx="30" ry="50"/>
      <ellipse fill="${color.secondary}" cx="362" cy="340" rx="30" ry="50"/>
      <!-- 꼬리 -->
      <ellipse fill="${color.secondary}" cx="340" cy="420" rx="40" ry="20" transform="rotate(-20 340 420)"/>
    </svg>`;
  }

  // Stage 4: 청년 (1:1.5 비율)
  if (stage === 4) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
      <rect fill="${color.bg}" width="512" height="512"/>
      <!-- 몸통 -->
      <ellipse fill="${color.primary}" cx="256" cy="340" rx="100" ry="100"/>
      <!-- 머리 -->
      <circle fill="${color.primary}" cx="256" cy="170" r="90"/>
      <!-- 눈 -->
      <ellipse fill="#FFF" cx="220" cy="165" rx="25" ry="30"/>
      <ellipse fill="#FFF" cx="292" cy="165" rx="25" ry="30"/>
      <circle fill="${color.eye}" cx="220" cy="170" r="15"/>
      <circle fill="${color.eye}" cx="292" cy="170" r="15"/>
      <circle fill="#FFF" cx="215" cy="163" r="5"/>
      <circle fill="#FFF" cx="287" cy="163" r="5"/>
      <!-- 자신감 있는 미소 -->
      <path d="M 220 210 Q 256 240 292 210" stroke="#333" stroke-width="5" fill="none" stroke-linecap="round"/>
      <!-- 팔 -->
      <ellipse fill="${color.secondary}" cx="130" cy="320" rx="35" ry="70"/>
      <ellipse fill="${color.secondary}" cx="382" cy="320" rx="35" ry="70"/>
      <!-- 꼬리 -->
      <path d="M 320 400 Q 400 380 420 450" stroke="${color.secondary}" stroke-width="30" fill="none" stroke-linecap="round"/>
    </svg>`;
  }

  // Stage 5: 마스터 (1:2 비율)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
    <rect fill="${color.bg}" width="512" height="512"/>
    <defs>
      <radialGradient id="aura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${color.eye}" stop-opacity="0.3"/>
        <stop offset="100%" stop-color="${color.eye}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <!-- 오라 -->
    <circle fill="url(#aura)" cx="256" cy="256" r="200"/>
    <!-- 몸통 -->
    <ellipse fill="${color.primary}" cx="256" cy="340" rx="100" ry="120"/>
    <!-- 머리 -->
    <circle fill="${color.primary}" cx="256" cy="150" r="80"/>
    <!-- 눈 (날카로움) -->
    <ellipse fill="#FFF" cx="224" cy="145" rx="22" ry="26"/>
    <ellipse fill="#FFF" cx="288" cy="145" rx="22" ry="26"/>
    <ellipse fill="${color.eye}" cx="224" cy="148" r="14"/>
    <ellipse fill="${color.eye}" cx="288" cy="148" r="14"/>
    <circle fill="#FFF" cx="220" cy="142" r="4"/>
    <circle fill="#FFF" cx="284" cy="142" r="4"/>
    <!-- 위엄있는 미소 -->
    <path d="M 220 185 Q 256 210 292 185" stroke="#333" stroke-width="4" fill="none" stroke-linecap="round"/>
    <!-- 강한 팔 -->
    <ellipse fill="${color.secondary}" cx="120" cy="300" rx="40" ry="80"/>
    <ellipse fill="${color.secondary}" cx="392" cy="300" rx="40" ry="80"/>
    <!-- 웅장한 꼬리 -->
    <path d="M 310 420 Q 420 400 450 320 Q 480 400 420 480" stroke="${color.secondary}" stroke-width="35" fill="none" stroke-linecap="round"/>
    <!-- 왕관/뿔 장식 -->
    <polygon fill="${color.eye}" points="200,90 210,60 220,90"/>
    <polygon fill="${color.eye}" points="256,80 266,40 276,80"/>
    <polygon fill="${color.eye}" points="292,90 302,60 312,90"/>
  </svg>`;
}
