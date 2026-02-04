// Gemini 2.5 Flash Image API 클라이언트
import { CharacterDNA } from './dna';
import { getPromptForStage, getEvolutionReferencePrompt } from './prompts';

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

export interface GenerateImageOptions {
  dna: CharacterDNA;
  stage: number;
  previousImageBase64?: string; // 진화 시 이전 단계 이미지 참조
  customPrompt?: string;        // v2.1: 커스텀 프롬프트 (프롬프트 시스템에서 생성)
}

export interface GenerateImageResult {
  success: boolean;
  imageBase64?: string;
  error?: string;
}

// 이미지 생성 함수
export async function generateCharacterImage(
  apiKey: string,
  options: GenerateImageOptions
): Promise<GenerateImageResult> {
  const { dna, stage, previousImageBase64, customPrompt } = options;

  try {
    // v2.1: 커스텀 프롬프트가 있으면 사용, 없으면 기존 방식
    let prompt: string;

    if (customPrompt) {
      prompt = customPrompt;
    } else {
      // 기존 프롬프트 생성 방식 (레거시 호환)
      prompt = getPromptForStage(stage, dna);

      // 진화 시 참조 프롬프트 추가
      if (previousImageBase64 && stage > 1) {
        prompt = getEvolutionReferencePrompt(stage - 1, stage) + '\n\n' + prompt;
      }
    }

    // API 요청 본문 구성
    const requestBody: Record<string, unknown> = {
      contents: [
        {
          parts: buildParts(prompt, previousImageBase64),
        },
      ],
      generationConfig: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    };

    // API 호출
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error:', errorText);
      return {
        success: false,
        error: `API 오류: ${response.status}`,
      };
    }

    const data = await response.json();

    // 응답에서 이미지 추출
    const imageBase64 = extractImageFromResponse(data);

    if (!imageBase64) {
      return {
        success: false,
        error: '이미지 생성 실패: 응답에 이미지가 없습니다',
      };
    }

    return {
      success: true,
      imageBase64,
    };
  } catch (error) {
    console.error('Image generation error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : '알 수 없는 오류',
    };
  }
}

// 요청 parts 구성
function buildParts(prompt: string, previousImageBase64?: string): Array<Record<string, unknown>> {
  const parts: Array<Record<string, unknown>> = [];

  // 이전 이미지가 있으면 먼저 추가 (진화 참조용)
  if (previousImageBase64) {
    parts.push({
      inlineData: {
        mimeType: 'image/png',
        data: previousImageBase64,
      },
    });
  }

  // 텍스트 프롬프트
  parts.push({
    text: prompt,
  });

  return parts;
}

// 응답에서 이미지 추출
function extractImageFromResponse(data: Record<string, unknown>): string | null {
  try {
    const candidates = data.candidates as Array<Record<string, unknown>> | undefined;
    if (!candidates || candidates.length === 0) {
      return null;
    }

    const content = candidates[0].content as Record<string, unknown> | undefined;
    if (!content) {
      return null;
    }

    const parts = content.parts as Array<Record<string, unknown>> | undefined;
    if (!parts) {
      return null;
    }

    // 이미지 파트 찾기
    for (const part of parts) {
      const inlineData = part.inlineData as Record<string, unknown> | undefined;
      if (inlineData && inlineData.data) {
        return inlineData.data as string;
      }
    }

    return null;
  } catch {
    return null;
  }
}

// Base64 이미지를 Blob으로 변환
export function base64ToBlob(base64: string, mimeType: string = 'image/png'): Blob {
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);

  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }

  const byteArray = new Uint8Array(byteNumbers);
  return new Blob([byteArray], { type: mimeType });
}

// Blob을 Base64로 변환
export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      // data:image/png;base64, 부분 제거
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// 이미지 URL을 Base64로 변환 (기존 이미지 참조용)
export async function imageUrlToBase64(url: string): Promise<string> {
  const response = await fetch(url);
  const blob = await response.blob();
  return blobToBase64(blob);
}
