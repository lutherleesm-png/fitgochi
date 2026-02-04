'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { getCharacterImage, getImageUrl, revokeImageUrl } from '@/lib/db';

interface CharacterViewProps {
  generation: number;
  name: string;
  animation?: 'breathe' | 'jump' | 'evolve' | 'shake' | 'none';
  size?: 'small' | 'medium' | 'large';
  visitorId?: string; // v2.0: AI 이미지 로드용
  imageUrl?: string;  // v2.0: 직접 이미지 URL 전달 (진화 시 사용)
}

export default function CharacterView({
  generation,
  name,
  animation = 'breathe',
  size = 'large',
  visitorId,
  imageUrl: propImageUrl,
}: CharacterViewProps) {
  // 점프 후 복귀 상태만 관리
  const [isJumpComplete, setIsJumpComplete] = useState(false);
  // AI 이미지 URL 상태
  const [aiImageUrl, setAiImageUrl] = useState<string | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  // 점프 애니메이션 후 숨쉬기로 복귀
  useEffect(() => {
    if (animation === 'jump') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsJumpComplete(false);
      const timer = setTimeout(() => {
        setIsJumpComplete(true);
      }, 600);
      return () => clearTimeout(timer);
    }
    setIsJumpComplete(false);
  }, [animation]);

  // AI 이미지 로드 (visitorId가 있을 때)
  useEffect(() => {
    let mounted = true;
    let objectUrl: string | null = null;

    const loadImage = async () => {
      if (!visitorId) {
        setAiImageUrl(null);
        return;
      }

      try {
        const imageData = await getCharacterImage(visitorId, generation);
        if (imageData && mounted) {
          objectUrl = getImageUrl(imageData.imageBlob);
          setAiImageUrl(objectUrl);
        } else if (mounted) {
          setAiImageUrl(null);
        }
      } catch (error) {
        console.error('Failed to load AI image:', error);
        if (mounted) setAiImageUrl(null);
      }
    };

    loadImage();

    return () => {
      mounted = false;
      if (objectUrl) {
        revokeImageUrl(objectUrl);
      }
    };
  }, [visitorId, generation]);

  // 실제 표시할 애니메이션 결정
  const displayAnimation = (animation === 'jump' && isJumpComplete) ? 'breathe' : animation;

  const sizeClasses = {
    small: 'w-16 h-16',
    medium: 'w-24 h-24',
    large: 'w-32 h-32 md:w-40 md:h-40',
  };

  const animationClasses = {
    breathe: 'character-breathe',
    jump: 'character-jump',
    evolve: 'character-evolve',
    shake: 'character-shake',
    none: '',
  };

  // 이미지 소스 결정: prop > AI 이미지 > fallback SVG
  const imageSrc = propImageUrl || aiImageUrl || `/characters/stage${generation}.svg`;
  const isAiImage = !!(propImageUrl || aiImageUrl);

  return (
    <div className="flex flex-col items-center gap-4">
      {/* 캐릭터 이미지 */}
      <div
        className={`${sizeClasses[size]} ${animationClasses[displayAnimation]} relative`}
      >
        {/* 로딩 플레이스홀더 */}
        {!imageLoaded && isAiImage && (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--surface)] rounded-lg">
            <span className="text-2xl animate-pulse">✨</span>
          </div>
        )}

        {isAiImage ? (
          // AI 생성 이미지 (Blob URL) - 일반 img 태그 사용
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageSrc}
            alt={name}
            className={`w-full h-full object-contain ${imageLoaded ? 'opacity-100' : 'opacity-0'} transition-opacity duration-300`}
            onLoad={() => setImageLoaded(true)}
          />
        ) : (
          // Fallback SVG - Next.js Image 사용
          <Image
            src={imageSrc}
            alt={name}
            fill
            className="object-contain pixelated"
            style={{ imageRendering: 'pixelated' }}
            priority
            onLoad={() => setImageLoaded(true)}
          />
        )}
      </div>

      {/* 캐릭터 이름 */}
      <div className="text-center">
        <p className="text-[10px] text-[var(--primary)] neon-text">{name}</p>
        <p className="text-[8px] text-gray-500 mt-1">{generation}세대</p>
      </div>

      {/* 그림자 */}
      <div
        className="w-16 h-4 bg-black/30 rounded-full blur-sm"
        style={{
          animation: displayAnimation === 'jump' ? 'none' : 'breathe 3s ease-in-out infinite',
          transform: displayAnimation === 'jump' ? 'scale(0.5)' : undefined,
        }}
      />
    </div>
  );
}
