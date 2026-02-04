import Dexie, { type EntityTable } from 'dexie';
import { CharacterDNA } from './ai/dna';
import {
  ActivityLog,
  EvolutionState,
  Attribute,
  ParsedActivity,
} from './ai/evolutionSystem';

// 일일 운동 기록 타입
export interface DailyLog {
  date: string;      // "2024-05-20" 형식 (Primary Key)
  done: boolean;     // 운동 완료 여부
  diary: string;     // 일기 내용
}

// Re-export evolution types for convenience
export type { ActivityLog, EvolutionState, Attribute, ParsedActivity };

// 현재 캐릭터 상태 타입
export interface CurrentPet {
  id: string;        // "current" (항상 하나만 유지)
  generation: number; // 현재 세대 (1~5)
  name: string;      // 캐릭터 이름
  createdAt: string; // 생성 일시
  lastEvolvedAt?: string; // 마지막 진화 일시
  dna?: CharacterDNA; // 캐릭터 DNA 정보 (v2.0 추가)
  visitorId?: string; // 방문자 ID (이미지 연결용)
  evolutionState?: EvolutionState; // 진화 상태 (v2.2 추가)
}

// 활동 로그 저장소 타입 (v2.2 추가)
export interface StoredActivityLog {
  id: string;        // auto-generated
  date: string;      // "2026-02-04" 형식
  rawInput: string;  // 사용자 원본 입력
  parsedActivities: string; // JSON stringified ParsedActivity[]
  attributeGains: string;   // JSON stringified Partial<Record<Attribute, number>>
  createdAt: string;
}

// 캐릭터 이미지 저장소 타입 (v2.0 추가)
export interface CharacterImage {
  id: string;        // "{visitorId}_stage_{N}" 형식 (Primary Key)
  visitorId: string; // 유저 식별자
  stage: number;     // 진화 단계 (1-5)
  imageBlob: Blob;   // 생성된 이미지 (PNG)
  createdAt: string; // 생성 일시
}

// Dexie 데이터베이스 클래스
const db = new Dexie('FitGochiDB') as Dexie & {
  dailyLogs: EntityTable<DailyLog, 'date'>;
  currentPet: EntityTable<CurrentPet, 'id'>;
  characterImages: EntityTable<CharacterImage, 'id'>;
  activityLogs: EntityTable<StoredActivityLog, 'id'>; // v2.2 추가
};

// 스키마 정의 (버전 3로 업그레이드)
db.version(1).stores({
  dailyLogs: 'date',
  currentPet: 'id'
});

db.version(2).stores({
  dailyLogs: 'date',
  currentPet: 'id',
  characterImages: 'id, visitorId, stage'  // v2.0: 이미지 저장소 추가
});

db.version(3).stores({
  dailyLogs: 'date',
  currentPet: 'id',
  characterImages: 'id, visitorId, stage',
  activityLogs: 'id, date, createdAt'  // v2.2: 활동 로그 추가
});

export { db };

// 유틸리티 함수들
export const getTodayString = (): string => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

export const getMonthLogs = async (year: number, month: number): Promise<DailyLog[]> => {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = `${year}-${String(month).padStart(2, '0')}-31`;

  return db.dailyLogs
    .where('date')
    .between(startDate, endDate, true, true)
    .toArray();
};

export const getLogByDate = async (date: string): Promise<DailyLog | undefined> => {
  return db.dailyLogs.get(date);
};

export const saveLog = async (log: DailyLog): Promise<void> => {
  await db.dailyLogs.put(log);
};

export const getCurrentPet = async (): Promise<CurrentPet | undefined> => {
  return db.currentPet.get('current');
};

export const savePet = async (pet: Omit<CurrentPet, 'id'>): Promise<void> => {
  await db.currentPet.put({ ...pet, id: 'current' });
};

export const getWorkoutCount = async (): Promise<number> => {
  const pet = await getCurrentPet();
  if (!pet) return 0;

  const lastEvolvedAt = pet.lastEvolvedAt || pet.createdAt;
  const logs = await db.dailyLogs
    .where('date')
    .above(lastEvolvedAt.split('T')[0])
    .toArray();

  return logs.filter(log => log.done).length;
};

export const getTotalWorkoutCount = async (): Promise<number> => {
  const logs = await db.dailyLogs.toArray();
  return logs.filter(log => log.done).length;
};

// ============ v2.0 추가 함수들 ============

// 이미지 ID 생성
export const getImageId = (visitorId: string, stage: number): string => {
  return `${visitorId}_stage_${stage}`;
};

// 캐릭터 이미지 저장
export const saveCharacterImage = async (
  visitorId: string,
  stage: number,
  imageBlob: Blob
): Promise<void> => {
  const id = getImageId(visitorId, stage);
  await db.characterImages.put({
    id,
    visitorId,
    stage,
    imageBlob,
    createdAt: new Date().toISOString(),
  });
};

// 캐릭터 이미지 조회
export const getCharacterImage = async (
  visitorId: string,
  stage: number
): Promise<CharacterImage | undefined> => {
  const id = getImageId(visitorId, stage);
  return db.characterImages.get(id);
};

// 특정 유저의 모든 이미지 조회
export const getAllCharacterImages = async (
  visitorId: string
): Promise<CharacterImage[]> => {
  return db.characterImages
    .where('visitorId')
    .equals(visitorId)
    .toArray();
};

// 이미지 Blob을 URL로 변환
export const getImageUrl = (imageBlob: Blob): string => {
  return URL.createObjectURL(imageBlob);
};

// 이미지 URL 해제 (메모리 정리)
export const revokeImageUrl = (url: string): void => {
  URL.revokeObjectURL(url);
};

// ============ v2.2 추가 함수들 (Evolution Track) ============

// 활동 로그 ID 생성
export const generateActivityLogId = (): string => {
  return `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// 활동 로그 저장
export const saveActivityLog = async (
  log: Omit<ActivityLog, 'id'>
): Promise<string> => {
  const id = generateActivityLogId();
  const storedLog: StoredActivityLog = {
    id,
    date: log.date,
    rawInput: log.rawInput,
    parsedActivities: JSON.stringify(log.parsedActivities),
    attributeGains: JSON.stringify(log.attributeGains),
    createdAt: log.createdAt,
  };
  await db.activityLogs.put(storedLog);
  return id;
};

// 활동 로그 조회 (날짜별)
export const getActivityLogsByDate = async (date: string): Promise<ActivityLog[]> => {
  const logs = await db.activityLogs
    .where('date')
    .equals(date)
    .toArray();

  return logs.map(log => ({
    id: log.id,
    date: log.date,
    rawInput: log.rawInput,
    parsedActivities: JSON.parse(log.parsedActivities),
    attributeGains: JSON.parse(log.attributeGains),
    createdAt: log.createdAt,
  }));
};

// 최근 활동 로그 조회
export const getRecentActivityLogs = async (limit: number = 10): Promise<ActivityLog[]> => {
  const logs = await db.activityLogs
    .orderBy('createdAt')
    .reverse()
    .limit(limit)
    .toArray();

  return logs.map(log => ({
    id: log.id,
    date: log.date,
    rawInput: log.rawInput,
    parsedActivities: JSON.parse(log.parsedActivities),
    attributeGains: JSON.parse(log.attributeGains),
    createdAt: log.createdAt,
  }));
};

// 진화 상태 업데이트 (CurrentPet에 저장)
export const updatePetEvolutionState = async (
  evolutionState: EvolutionState
): Promise<void> => {
  const pet = await getCurrentPet();
  if (pet) {
    await db.currentPet.update('current', { evolutionState });
  }
};

// 진화 상태 조회
export const getPetEvolutionState = async (): Promise<EvolutionState | undefined> => {
  const pet = await getCurrentPet();
  return pet?.evolutionState;
};
