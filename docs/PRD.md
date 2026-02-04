# 📝 PRD (v2.2): AI 운동 파트너, "FitGotchi Web"

> **버전 히스토리**
> - v1.0 (2026-02-02): 초기 기획
> - v1.1 (2026-02-02): MVP 구현 완료
> - v2.0 (2026-02-02): AI 이미지 생성 기반 캐릭터 시스템 추가
> - v2.1 (2026-02-03): 속성(Element) 시스템, 귀여움 정의, 구도 강제 추가
> - **v2.2 (2026-02-04): Evolution Track 시스템, 활동 기반 진화 방향 추가**

---

## 1. 프로젝트 개요 (Overview)

| 항목 | 내용 |
|------|------|
| **프로젝트명** | FitGotchi (Web Ver.) |
| **형태** | 모바일 브라우저에 최적화된 반응형 웹 애플리케이션 (설치 불필요) |
| **핵심 가치** | 캘린더에 채워지는 운동 기록("도장 찍기")과 그에 따라 변화하는 **나만의 AI 생성 캐릭터**("시각적 보상")의 결합 |
| **차별점** | 유저마다 고유한 캐릭터가 AI로 생성되며, **일상 활동에 따라 다른 방향으로 진화** |

---

## 2. 사용자 시나리오 (User Flow)

### 2.1 접속 & 로딩
- 웹사이트 URL 접속
- `IndexedDB`를 확인하여 기존 유저면 '홈', 신규 유저면 '캐릭터 생성' 화면으로 이동

### 2.2 캐릭터 생성 (신규 유저) ⭐ UPDATED (v2.1)
1. 간단한 환영 메시지 표시
2. **속성 선택** UI 표시 (6가지 중 선택 또는 랜덤) ⭐ NEW
3. 캐릭터 이름 입력
4. `[시작하기!]` 버튼 클릭
5. 시스템이 **유저 고유 DNA 시드 + 선택 속성** 생성
6. Gemini API로 **Stage 1 (알) 이미지** 생성 (로딩 2-5초)
7. 생성된 알 이미지와 함께 홈 화면으로 이동

### 2.3 홈 화면 (The Room)
- 가운데 **AI 생성 캐릭터**가 대기 중 (CSS Animation으로 "숨쉬기" 동작)
- 하단에 주요 버튼 2개: `[기록하기]`, `[달력 보기]`
- 캐릭터 이미지는 IndexedDB에서 로드 (API 재호출 없음)

### 2.4 기록하기 (Input)
- 오늘 날짜의 운동 여부(💪/😴)와 짧은 일기를 작성
- 저장 시 캐릭터가 "기뻐하는" 짧은 리액션(점프) 표시

### 2.5 달력 보기 (Calendar View)
- 이번 달 달력이 모달로 표시
- 운동을 한 날은 녹색(✓), 안 한 날은 회색(z)으로 채워짐 (잔디 심기 효과)
- 특정 날짜를 누르면 과거 일기를 볼 수 있음

### 2.6 진화 (Evolution) ⭐ UPDATED
1. 달력에 "운동 완료" 마크가 3개 이상 쌓이면 화면 상단에 `[⚡ 진화 가능!]` 알림 표시
2. 클릭 시 진화 연출 모달 오픈
3. **이전 단계 이미지를 참조**하여 Gemini API로 새 이미지 생성 (로딩 2-5초)
4. 이전 → 새 캐릭터 **전환 애니메이션** 재생
5. 새 캐릭터가 홈 화면에 표시

---

## 3. 핵심 기능 명세 (Feature Spec)

### A. 메인 화면 (Character View)

| 구분 | 설명 |
|------|------|
| **Layout** | 모바일 세로 뷰 기준, 상단 60%는 캐릭터 공간, 하단 40%는 컨트롤 패널 |
| **캐릭터 표시** | IndexedDB에 저장된 AI 생성 이미지 (PNG, 512x512) |
| **Interaction** | CSS 애니메이션으로 캐릭터가 "숨 쉬는" 동작 수행 |
| **Animation** | breathe(숨쉬기), jump(점프), evolve(진화), shake(흔들림) |

### B. 캘린더형 다이어리 (Calendar System)

| 구분 | 설명 |
|------|------|
| **UI 컨셉** | 레트로 픽셀 스타일 달력 (Windows 95 감성) |
| **월별 이동** | `<` `2024.05` `>` 형태의 네비게이션 |
| **상태 표시** | ✅ 운동함(초록), ❌ 안함(회색), ⬜ 기록없음(빈칸) |
| **상세 보기** | 날짜 클릭 시 모달창으로 그날의 일기(Text) 표시 |

### C. 진화 시스템 ⭐ UPDATED

| 세대 | 이름 | 필요 운동 | 머리:몸 비율 | 형태 | 채도 | 설명 |
|------|------|----------|-------------|------|------|------|
| 1 | 알 | 0 | 1:1 | 100% 원형 | 40% | 신비로운 알이에요 |
| 2 | 아기핏 | 3 | 1:1 | 100% 원형 | 50% | 귀여운 아기가 태어났어요! |
| 3 | 소년핏 | 3 | 1:1.5 | 70% 원형 | 60% | 조금씩 성장하고 있어요! |
| 4 | 청년핏 | 3 | 1:2 | 50% 원형 | 70% | 멋지게 성장했어요! |
| 5 | 마스터핏 | 3 | 1:2.5 | 30% 원형 | 80% | 최종 진화! 피트니스 마스터! |

> **디자인 원칙**: 콘라트 로렌츠의 "아기 스키마(Kindchenschema)" 이론 적용
> - 초기 단계: 큰 머리, 큰 눈, 둥근 형태 → 양육 본능 자극 (귀여움)
> - 진화할수록: 비율 성숙화, 각진 요소 증가 → 성장 느낌

### D. 캐릭터 DNA 시스템 ⭐ UPDATED (v2.1)

유저마다 고유한 캐릭터를 보장하면서, 진화 전체에 걸쳐 "같은 캐릭터"임을 인식할 수 있도록 DNA 시스템 적용.

#### DNA 구성 요소

| 구분 | 요소 | 설명 | 진화 시 변화 |
|------|------|------|-------------|
| **불변** | **element** ⭐ | 속성 (dark/holy/fire/water/grass/wind) | ❌ 유지 |
| **불변** | eyeShape | 눈 모양 (round-sparkle, oval-shine 등) | ❌ 유지 |
| **불변** | eyeColor | 눈 색상 (hex 코드) | ❌ 유지 |
| **불변** | primaryHue | 기본 색조 (HSL 0-360) | ❌ 유지 |
| **불변** | signaturePattern | 시그니처 마킹 (star, heart 등) | ❌ 유지 |
| **불변** | signaturePosition | 마킹 위치 (forehead, cheek 등) | ❌ 유지 |
| **가변** | headToBodyRatio | 머리:몸 비율 | ✅ 단계별 변화 |
| **가변** | saturation | 색상 채도 | ✅ 단계별 증가 |
| **가변** | roundness | 형태의 둥근 정도 | ✅ 단계별 감소 |
| **가변** | accessories | 액세서리 | ✅ 단계별 추가 |

#### DNA 생성 로직

```javascript
// 유저 ID + 생성 시간으로 고유 시드 생성
const seed = hashCode(`${userId}-${createdAt}`);
const rng = new SeededRandom(seed);

const dna = {
  eyeShape: rng.pick(['round-sparkle', 'oval-shine', 'dot-cute']),
  eyeColor: rng.pick(['#4A90D9', '#7ED321', '#F5A623', '#D0021B']),
  primaryHue: rng.int(0, 360),
  signaturePattern: rng.pick(['star', 'heart', 'diamond', 'crescent']),
  signaturePosition: rng.pick(['forehead', 'cheek', 'chest']),
  seed: seed
};
```

### E. 속성(Element) 시스템 ⭐ NEW (v2.1)

캐릭터의 외형과 분위기를 결정하는 6가지 속성 시스템.

#### 속성 목록

| 속성 | 이모지 | 한국어명 | 주요 색상 | 분위기 |
|------|--------|---------|----------|--------|
| **Dark** | 🌑 | 어둠 | 퍼플/블랙/마젠타 | 신비롭고 강력한 |
| **Holy** | ✨ | 성 | 골드/화이트/스카이블루 | 신성하고 순수한 |
| **Fire** | 🔥 | 불 | 레드/오렌지/블랙 | 뜨겁고 열정적인 |
| **Water** | 💧 | 물 | 블루/시안/투명 | 차분하고 유연한 |
| **Grass** | 🌿 | 풀 | 그린/브라운/옐로우 | 생명력 넘치는 |
| **Wind** | 💨 | 바람 | 화이트/민트/실버 | 자유롭고 빠른 |

#### 속성별 시각 효과

| 속성 | 몸 색상 | 눈 색상 | 이펙트 | 배경 |
|------|--------|--------|--------|------|
| Dark | 발광 흰색 + 보라 악센트 | 마젠타 글로우 | 바이오루미네센스 | 어두운 보이드 |
| Holy | 황금빛 흰색 + 하늘 악센트 | 따뜻한 골드 | 신성한 오라 | 부드러운 골드 그라데이션 |
| Fire | 진홍색 + 오렌지 악센트 | 오렌지 글로우 | 불꽃 파티클 | 어두운 연기 |
| Water | 반투명 아쿠아 + 시안 | 청록 글로우 | 물방울, 거품 | 깊은 바다 블루 |
| Grass | 밝은 초록 + 갈색 악센트 | 황록색 | 나뭇잎, 꽃가루 | 숲 그림자 |
| Wind | 은빛 흰색 + 민트 악센트 | 연한 하늘색 | 바람 자국, 깃털 | 하늘 + 구름 |

#### 속성 선택 UI

```
┌────────────────────────────────────┐
│          속성 선택                 │
├────────────────────────────────────┤
│  ┌────┐  ┌────┐  ┌────┐           │
│  │ 🌑 │  │ ✨ │  │ 🔥 │           │
│  │어둠│  │ 성 │  │ 불 │           │
│  └────┘  └────┘  └────┘           │
│  ┌────┐  ┌────┐  ┌────┐           │
│  │ 💧 │  │ 🌿 │  │ 💨 │           │
│  │ 물 │  │ 풀 │  │바람│           │
│  └────┘  └────┘  └────┘           │
├────────────────────────────────────┤
│  🎲 랜덤 속성                      │
└────────────────────────────────────┘
```

### F. 귀여움(Cuteness) 정의 ⭐ NEW (v2.1)

콘라트 로렌츠의 "아기 스키마(Kindchenschema)" 이론을 기반으로 한 귀여움 설계.

#### 진화 단계별 머리:몸통 비율

| Stage | 비율 | 귀여움 레벨 | 프롬프트 키워드 |
|-------|------|------------|----------------|
| 1 (알) | N/A | 신비로움 | `egg shape, oval` |
| 2 (아기) | **1:1** | 최대 귀여움 | `chibi, huge head, tiny body, 1:1 ratio` |
| 3 (소년) | **1:1.2** | 매우 귀여움 | `cute proportions, large head, 1:1.2 ratio` |
| 4 (청년) | **1:1.5** | 균형잡힌 | `balanced proportions, 1:1.5 ratio` |
| 5 (성체) | **1:2** | 위엄+귀여움 | `mature proportions, 1:2 ratio` |

#### 귀여움 필수 요소

```
CUTENESS REQUIREMENTS:
- 둥글고 부드러운 얼굴형
- 크고 반짝이는 눈 (하이라이트 필수)
- 부드러운 곡선, 날카로운 모서리 없음
- 친근하고 다가가기 쉬운 표정
- 모든 연령대에 어필하는 캐릭터 디자인
```

### G. 구도 강제 (MVP) ⭐ NEW (v2.1)

모핑 애니메이션 호환성과 일관된 UX를 위한 구도 표준화.

#### 모든 단계 공통 구도

```
COMPOSITION (STRICT - DO NOT DEVIATE):
┌──────────────────────────────────┐
│           (상단 여백)             │
│                                  │
│        ┌──────────────┐          │
│        │              │          │
│        │   캐릭터     │ ◄─ 중앙  │
│        │   (70%)      │   정렬   │
│        │              │          │
│        └──────────────┘          │
│                                  │
│    ━━━━━━━━━━━━━━━━━━━━━━━━━    │
│    (단색 배경, 그라데이션 없음)   │
└──────────────────────────────────┘

- 정확히 중앙 배치
- 정면 대칭 포즈
- 단색 어두운 배경 (패턴 없음)
- 전신 표시 (머리부터 발/꼬리까지)
- 프레임의 70% 차지
- 1:1 정사각형 비율
- 바닥 없음, 그림자 없음, 공중에 떠있는 느낌
- 다른 오브젝트나 캐릭터 없음
- 애니메이션 적용이 쉬운 깔끔한 구도
```

#### 구도 강제 이유

1. **img2img 진화**: 이전 이미지 참조 시 캐릭터 위치 일관성 필요
2. **CSS 애니메이션**: breathe, jump, evolve 등 효과 적용 용이
3. **배경 분리 불필요**: 단색 배경으로 추가 처리 없이 바로 사용

### H. AI 이미지 생성 시스템 ⭐ UPDATED (v2.1)

#### 사용 모델

| 항목 | 내용 |
|------|------|
| **모델** | Gemini 2.5 Flash Image |
| **비용** | $0.039 / 이미지 (1024x1024) |
| **생성 속도** | 3-5초 |
| **특징** | 캐릭터 일관성 유지, 대화형 편집, 멀티 이미지 참조 |

#### 생성 타이밍

| 시점 | 동작 | API 호출 |
|------|------|---------|
| 최초 캐릭터 생성 | Stage 1 (알) 이미지 생성 | 1회 |
| 진화 시 | 이전 이미지 참조하여 새 단계 생성 | 1회/진화 |
| 홈 화면 접속 | IndexedDB에서 로드 | **0회** |

#### 이미지 구도 요구사항 (모핑 대비)

모든 진화 단계에서 동일한 구도를 유지하여 향후 모핑 애니메이션 적용 가능:

```
┌─────────────────────────────────┐
│                                 │
│      [여백 - 진화 공간]         │
│                                 │
│          ┌───────┐              │
│          │  머리  │              │
│          └───┬───┘              │
│              │                  │
│          ┌───┴───┐              │
│          │  몸통  │ ← 중앙 고정  │
│          └───┬───┘              │
│             ╱ ╲                 │
│        [발/다리 영역]           │
│                                 │
│       ─────────────             │
│       [바닥선 15%]              │
└─────────────────────────────────┘

- 캐릭터 중앙 정렬
- 프레임의 60-80% 차지 (단계별 증가)
- 바닥선 하단 15% 고정
- 투명 배경
- 정면 뷰, 눈높이 카메라
```

#### 프롬프트 구조

```
[구도 요구사항]
COMPOSITION: Centered, full view, transparent background, front-facing.
Character occupies {60-80}% of frame height. Bottom at 15% from edge.

[DNA 불변 요소]
- Eye style: {eyeShape}, color {eyeColor}
- Signature: {signaturePattern} on {signaturePosition}
- Color family: hsl({primaryHue}, {saturation}%, 60%)

[단계별 가변 요소]
- Head to body ratio: {ratio}
- Shape: {roundness}% rounded
- Accessories: {accessories}

[스타일]
Style: Kawaii, chibi proportions, soft cel-shading
```

### I. Evolution Track 시스템 ⭐ NEW (v2.2)

일상 활동에 따라 캐릭터의 진화 방향이 달라지는 시스템.

#### 활동 → 속성 매핑 체계

```
┌─────────────────────────────────────────────────────────────┐
│                    EVOLUTION ATTRIBUTES                      │
├─────────────┬─────────────┬─────────────┬─────────────────────┤
│   PHYSICAL  │   MENTAL    │   SOCIAL    │   SPIRITUAL        │
├─────────────┼─────────────┼─────────────┼─────────────────────┤
│ Strength 💪 │ Wisdom 📚   │ Charisma ✨  │ Virtue 😇          │
│ Agility ⚡   │ Focus 🎯    │ Empathy 💕  │ Harmony ☯️          │
│ Endurance 🏃│ Creativity 🎨│ Leadership 👑│ Mysticism 🔮       │
└─────────────┴─────────────┴─────────────┴─────────────────────┘
```

#### 활동 카테고리 → 속성 매핑

| Category | 예시 활동 | 영향 속성 |
|----------|----------|----------|
| **Cardio** | 달리기, 수영, 자전거 | Agility ↑↑, Endurance ↑↑ |
| **Strength** | 웨이트, 푸쉬업, 스쿼트 | Strength ↑↑↑, Endurance ↑ |
| **Mindfulness** | 명상, 요가, 스트레칭 | Focus ↑↑, Harmony ↑↑ |
| **Learning** | 독서, 공부, 강의 | Wisdom ↑↑↑, Focus ↑ |
| **Creative** | 그림, 음악, 글쓰기 | Creativity ↑↑↑, Mysticism ↑ |
| **Social Good** | 봉사, 기부, 도움 | Virtue ↑↑↑, Empathy ↑↑ |
| **Social** | 모임, 대화, 협업 | Charisma ↑↑, Leadership ↑↑ |
| **Nature** | 등산, 산책, 캠핑 | Harmony ↑↑, Endurance ↑, Mysticism ↑ |

#### 진화 경로 (Evolution Path)

누적된 속성에 따라 Stage 3 이상에서 진화 방향이 결정됨:

| Path | 이름 | 조건 | 시각적 특성 |
|------|------|------|------------|
| ⚔️ **Warrior** | 전사 | Strength + Endurance 우세 | 근육질, 갑옷 무늬, 강인한 눈빛 |
| 💨 **Swift** | 질풍 | Agility 우세 | 날렵한 체형, 깃털/날개 요소, 바람 이펙트 |
| 📖 **Sage** | 현자 | Wisdom + Focus 우세 | 큰 이마, 안경/서책, 빛나는 눈 |
| 🎭 **Artist** | 예술가 | Creativity 우세 | 무지개 패턴, 붓/악기 요소, 창의적 포즈 |
| 🛡️ **Guardian** | 수호자 | Virtue + Empathy 우세 | 후광, 날개, 황금빛 아우라 |
| 🌿 **Spirit** | 정령 | Harmony + Mysticism 우세 | 반투명, 자연 요소, 명상 포즈 |
| 👑 **Leader** | 지도자 | Charisma + Leadership 우세 | 왕관/휘장, 당당한 자세 |
| ☯️ **Balanced** | 균형 | 고르게 발전 | 조화로운 색상, 음양 패턴 |

#### 하이브리드 진화

두 가지 경로가 비슷하게 발달하면 특별한 하이브리드 진화 발생:

| 하이브리드 | 조합 | 설명 |
|-----------|------|------|
| 📜⚔️ **Battle Scholar** | Warrior + Sage | 힘과 지혜를 겸비한 전략가 |
| 💨🎭 **Wind Dancer** | Swift + Artist | 바람처럼 우아한 무용수 |
| 🌿🛡️ **Forest Keeper** | Guardian + Spirit | 자연을 지키는 수호정령 |
| 📖🔮 **Mystic Sage** | Sage + Spirit | 마법과 지식의 현자 |
| ⚔️👑 **Champion** | Warrior + Leader | 영웅적인 챔피언 |

#### LLM 활동 파싱 플로우

```
User Input: "오늘 1시간 달리기 후 공원에서 명상했어"
                    ↓
            ┌──────────────┐
            │  LLM Parser  │ (Gemini API)
            └──────┬───────┘
                   ↓
    ┌──────────────────────────────┐
    │ Extracted Activities:        │
    │ • Running (60min) → Cardio   │
    │ • Park meditation → Nature   │
    │                   + Mindful  │
    └──────────────────┬───────────┘
                       ↓
    ┌──────────────────────────────┐
    │ Attribute Gains:             │
    │ • Agility: +3                │
    │ • Endurance: +2              │
    │ • Harmony: +3                │
    │ • Focus: +2                  │
    └──────────────────────────────┘
```

#### 진화 시 시각적 반영

| Stage | 진화 경로 반영 정도 |
|-------|-------------------|
| 1 (알) | 없음 |
| 2 (아기) | 없음 |
| 3 (소년) | 미묘한 힌트 (subtle hints) |
| 4 (청년) | 발현 중 (developing) |
| 5 (마스터) | 완전 발현 (fully manifested) |

---

## 4. 데이터 구조 (IndexedDB Schema)

### Store: `daily_logs`

| 필드 | 타입 | 설명 |
|------|------|------|
| `date` (PK) | String | 날짜 ("2024-05-20" 형식) |
| `done` | Boolean | 운동 수행 여부 |
| `diary` | String | 일기 내용 |

### Store: `current_pet` ⭐ UPDATED (v2.2)

| 필드 | 타입 | 설명 |
|------|------|------|
| `id` (PK) | String | 항상 "current" |
| `generation` | Number | 현재 세대 (1~5) |
| `name` | String | 캐릭터 이름 |
| `createdAt` | String | 생성 일시 |
| `lastEvolvedAt` | String | 마지막 진화 일시 |
| `dna` | Object | 캐릭터 DNA 정보 |
| `evolutionState` ⭐ | Object | 진화 상태 정보 (v2.2) |

#### `dna` 객체 구조

```javascript
{
  eyeShape: String,        // "round-sparkle"
  eyeColor: String,        // "#4A90D9"
  primaryHue: Number,      // 0-360
  signaturePattern: String, // "star"
  signaturePosition: String, // "forehead"
  seed: String             // 재현용 시드값
}
```

#### `evolutionState` 객체 구조 ⭐ NEW (v2.2)

```javascript
{
  attributes: {            // 12개 속성 누적 포인트
    strength: Number,
    agility: Number,
    endurance: Number,
    wisdom: Number,
    focus: Number,
    creativity: Number,
    charisma: Number,
    empathy: Number,
    leadership: Number,
    virtue: Number,
    harmony: Number,
    mysticism: Number
  },
  dominantPath: String,    // "warrior" | "sage" | "balanced" 등
  pathHistory: String[],   // 진화 시점마다 기록
  lastUpdated: String      // 마지막 업데이트 일시
}
```

### Store: `character_images`

| 필드 | 타입 | 설명 |
|------|------|------|
| `id` (PK) | String | "{visitorId}_stage_{N}" 형식 |
| `visitorId` | String | 유저 식별자 |
| `stage` | Number | 진화 단계 (1-5) |
| `imageBlob` | Blob | 생성된 이미지 (PNG) |
| `createdAt` | String | 생성 일시 |

> **참고**: 이미지는 영구 저장되며, 한 번 생성된 캐릭터 이미지는 다시 API를 호출하지 않습니다.

### Store: `activity_logs` ⭐ NEW (v2.2)

| 필드 | 타입 | 설명 |
|------|------|------|
| `id` (PK) | String | 자동 생성 ID |
| `date` | String | 날짜 ("2026-02-04" 형식) |
| `rawInput` | String | 사용자 원본 입력 |
| `parsedActivities` | String | JSON (파싱된 활동 배열) |
| `attributeGains` | String | JSON (속성 포인트 증가량) |
| `createdAt` | String | 생성 일시 |

#### `parsedActivities` 예시

```javascript
[
  {
    category: "cardio",
    description: "30분 달리기",
    duration: 30,
    intensity: "medium"
  },
  {
    category: "mindfulness",
    description: "공원 명상",
    duration: 20,
    intensity: "low"
  }
]
```

---

## 5. 기술 스택 ⭐ UPDATED

| 구분 | 기술 |
|------|------|
| **Framework** | Next.js 16 (App Router) |
| **Styling** | Tailwind CSS v4 + Custom CSS |
| **Database** | Dexie.js (IndexedDB wrapper) |
| **Font** | Press Start 2P (Google Fonts) |
| **Animation** | CSS Keyframes |
| **AI Image** | Google Gemini 2.5 Flash Image API ⭐ NEW |
| **Image Processing** | Sharp (구도 정규화, 리사이징) ⭐ NEW |

---

## 6. 아키텍처 다이어그램 ⭐ UPDATED

```
┌─────────────────────────────────────────────────────────────────┐
│                        User's Browser                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   page.tsx  │  │  Components │  │      IndexedDB          │  │
│  │   (메인)    │◄─►│  (UI 모듈)  │◄─►│      (Dexie.js)        │  │
│  └──────┬──────┘  └─────────────┘  │  ├─ daily_logs          │  │
│         │                          │  ├─ current_pet (+ DNA) │  │
│         │                          │  └─ character_images ⭐  │  │
│         │                          └─────────────────────────┘  │
│         │                                      ▲                 │
│         │         ┌────────────────────────────┘                 │
│         │         │ 이미지 로드 (API 호출 없음)                   │
│         ▼         ▼                                              │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                    CSS Animations                            ││
│  │            breathe | jump | evolve | shake                   ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
         │
         │ 캐릭터 생성/진화 시에만 호출
         ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Gemini 2.5 Flash Image API                    │
│                                                                  │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐       │
│  │  DNA 기반    │ ─► │  이미지 생성  │ ─► │  512x512     │       │
│  │  프롬프트    │    │  (3-5초)     │    │  PNG 반환    │       │
│  └──────────────┘    └──────────────┘    └──────────────┘       │
│                                                                  │
│  진화 시: 이전 단계 이미지를 참조 입력으로 함께 전송              │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 데이터 흐름

```
[신규 유저]
    │
    ▼
DNA 시드 생성 ──► 프롬프트 생성 ──► Gemini API ──► 이미지 저장
                                                      │
                                                      ▼
[기존 유저] ─────────────────────────────────► IndexedDB에서 로드
                                                      │
                                                      ▼
                                                  화면 표시
```

---

## 7. 디렉토리 구조 ⭐ UPDATED

```
fitgochi/
├── app/
│   ├── api/
│   │   ├── generate/route.ts     # AI 이미지 생성 API ⭐ NEW
│   │   └── evolve/route.ts       # 진화 API (이미지 생성 포함)
│   ├── globals.css               # 전역 스타일 + 애니메이션
│   ├── layout.tsx                # 루트 레이아웃 + 폰트
│   └── page.tsx                  # 메인 페이지
├── components/
│   ├── Calendar.tsx              # 레트로 캘린더
│   ├── CharacterView.tsx         # 캐릭터 표시 (AI 이미지)
│   ├── DiaryModal.tsx            # 일기 상세
│   ├── EvolutionModal.tsx        # 진화 연출
│   ├── CharacterCreation.tsx     # 캐릭터 생성 화면 ⭐ NEW
│   ├── LoadingOverlay.tsx        # AI 생성 로딩 ⭐ NEW
│   ├── PixelButton.tsx           # 레트로 버튼
│   └── RecordModal.tsx           # 운동 기록
├── lib/
│   ├── ai/
│   │   ├── gemini.ts             # Gemini API 클라이언트
│   │   ├── prompts.ts            # 단계별 프롬프트 템플릿
│   │   ├── promptSystem.ts       # 프롬프트 시스템 (v2.1)
│   │   ├── dna.ts                # DNA 생성 로직
│   │   └── evolutionSystem.ts    # Evolution Track 시스템 ⭐ NEW (v2.2)
│   ├── characters.ts             # 진화 단계 데이터
│   └── db.ts                     # Dexie.js 설정 (v3 - activity_logs 추가)
├── public/
│   └── placeholder/              # 로딩 중 표시할 플레이스홀더
└── docs/
    ├── PRD.md                    # 기획서
    └── prompts/                  # 프롬프트 레퍼런스 ⭐ NEW
        └── stage-prompts.md
```

---

## 8. 비용 예측 ⭐ NEW

### 유저당 API 호출 횟수

| 시점 | 호출 수 |
|------|--------|
| 최초 캐릭터 생성 | 1회 |
| 진화 (Stage 2→5) | 4회 |
| **총합 (평생)** | **5회** |

> 한 번 생성된 이미지는 IndexedDB에 영구 저장되므로, 이후 접속 시 API 호출 없음

### 규모별 예상 비용

| MAU | 신규 유저 비율 | 월간 생성 수 | 월 비용 |
|-----|--------------|-------------|--------|
| 100 | 50% | ~300 | **$12** |
| 1,000 | 30% | ~1,800 | **$70** |
| 10,000 | 20% | ~12,000 | **$468** |

> **계산 기준**
> - 신규 유저: 캐릭터 생성 1회 + 평균 진화 2회 = 3회
> - 기존 유저: 평균 진화 1회 = 1회
> - 단가: $0.039/이미지

---

## 9. 향후 계획 ⭐ UPDATED (v2.2)

### 완료
- [x] ~~Gemini API 연동~~ → AI 이미지 생성 기반 고유 캐릭터 시스템으로 구현
- [x] ~~속성(Element) 시스템~~ → 6가지 속성, 귀여움 정의, 구도 강제 (v2.1)
- [x] ~~Evolution Track 시스템~~ → 활동 기반 진화 방향 결정 (v2.2)

### Phase 2 (현재)
- [ ] Activity Input UI 구현 (자연어 활동 입력)
- [ ] LLM 활동 파싱 API 연동
- [ ] 진화 모핑 애니메이션 (Canvas/CSS 기반 이전→이후 전환)
- [ ] 속성 현황 대시보드 UI

### Phase 3
- [ ] PWA 지원 (오프라인 모드, 이미지 프리로드)
- [ ] 캐릭터 공유 기능 (이미지 다운로드, SNS 공유)
- [ ] 캐릭터 갤러리 (모든 진화 단계 한눈에 보기)

### Phase 4
- [ ] 소셜 기능 (친구와 진화 경쟁)
- [ ] 업적 시스템 + 희귀 액세서리
- [ ] 일기 감정 분석 → 캐릭터 표정/분위기 반영

---

## 부록 A: 프롬프트 예시

### Stage 1: 알

```
COMPOSITION: Centered, full view, transparent background, front-facing.
Character occupies 60% of frame height. Bottom at 15% from edge.

Create a mysterious glowing egg character:
- Shape: Perfect oval/egg shape, smooth surface
- Primary color: hsl({primaryHue}, 40%, 75%) - soft pastel
- Subtle glow effect around edges
- Faint {signaturePattern} pattern visible through shell
- Two small closed eyes (sleeping) - curved lines like ^^
- Tiny blush marks on "cheeks" area

Style: Kawaii, soft shading, dreamy atmosphere
Mood: Peaceful, mysterious, full of potential
```

### Stage 2: 아기핏

```
COMPOSITION: Centered, full view, transparent background, front-facing.
Character occupies 65% of frame height. Bottom at 15% from edge.

Create an adorable baby blob creature:
- Head to body ratio: 1:1 (head equals body size)
- Shape: 100% rounded, no sharp edges anywhere
- Eyes: Large {eyeShape} eyes, {eyeColor} color
        Eyes take up 40% of face width
        Sparkling highlight in each eye
- Signature: Small {signaturePattern} mark on {signaturePosition}
- Color: hsl({primaryHue}, 50%, 70%)
- Tiny stub limbs (barely visible bumps)
- Rosy cheeks with soft pink blush

Style: Maximum kawaii, chibi proportions, soft cel-shading
Mood: Innocent, curious, needs protection
```

### Stage 5: 마스터핏

```
COMPOSITION: Centered, full view, transparent background, front-facing.
Character occupies 80% of frame height. Bottom at 15% from edge.

Create a majestic master-level creature:
- Head to body ratio: 1:2.5 (heroic proportions)
- Shape: 30% rounded essence, 70% powerful/defined
- Eyes: Same {eyeShape} base, {eyeColor} color - NOW GLOWING
        Wisdom and power in expression
- Signature: {signaturePattern} on {signaturePosition} - GLOWING BRIGHTLY
- Color: hsl({primaryHue}, 80%, 50%) - rich, powerful
- Accessories: Crown or halo element, flowing energy aura
- Special: Subtle energy particles around character

Style: Majestic kawaii - cute origins with heroic evolution
Mood: Accomplished, powerful yet kind, protector
```

---

## 부록 B: DNA 시드 예시

```javascript
// 유저 "user_abc123"이 2026-02-02에 생성한 캐릭터
const seed = hashCode("user_abc123-2026-02-02T10:30:00Z");
// seed = "7f3a9b2c"

const dna = {
  eyeShape: "round-sparkle",      // seed 기반 선택
  eyeColor: "#4A90D9",            // 파란 계열
  primaryHue: 220,                // 파란색 (HSL)
  signaturePattern: "star",       // 이마에 별 마크
  signaturePosition: "forehead",
  seed: "7f3a9b2c"
};

// 동일 seed = 항상 동일 DNA = 항상 동일 캐릭터 계열
```
