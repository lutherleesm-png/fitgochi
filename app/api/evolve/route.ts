import { NextResponse } from 'next/server';

// 모의 모드 - 실제 Gemini API 연동 시 교체
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { currentGeneration, diaryEntries } = body;

    // 다음 세대 계산
    const nextGeneration = Math.min(currentGeneration + 1, 5);

    // 모의 응답 (실제 구현 시 Gemini API 호출)
    // 실제로는 diaryEntries를 분석하여 캐릭터 특성을 결정할 수 있음
    const response = {
      success: true,
      generation: nextGeneration,
      characterUrl: `/characters/stage${nextGeneration}.svg`,
      message: getEvolutionMessage(nextGeneration),
    };

    // 모의 딜레이 (실제 API 호출 시간 시뮬레이션)
    await new Promise((resolve) => setTimeout(resolve, 1000));

    return NextResponse.json(response);
  } catch (error) {
    console.error('Evolution API error:', error);
    return NextResponse.json(
      { success: false, error: 'Evolution failed' },
      { status: 500 }
    );
  }
}

function getEvolutionMessage(generation: number): string {
  const messages: Record<number, string> = {
    2: '알에서 귀여운 아기핏이 태어났어요!',
    3: '아기핏이 소년핏으로 성장했어요!',
    4: '소년핏이 청년핏으로 진화했어요!',
    5: '마침내 마스터핏으로 완전체가 되었어요!',
  };
  return messages[generation] || '진화에 성공했어요!';
}
