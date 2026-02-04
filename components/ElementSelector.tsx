'use client';

import React from 'react';
import { ElementType, ELEMENT_INFO } from '@/lib/ai/promptSystem';

interface ElementSelectorProps {
  selected: ElementType | null;
  onSelect: (element: ElementType) => void;
}

const ELEMENTS: ElementType[] = ['dark', 'holy', 'fire', 'water', 'grass', 'wind'];

export default function ElementSelector({ selected, onSelect }: ElementSelectorProps) {
  return (
    <div className="w-full">
      <label className="text-[10px] text-gray-400 block mb-3">
        속성 선택
      </label>

      <div className="grid grid-cols-3 gap-2">
        {ELEMENTS.map((element) => {
          const info = ELEMENT_INFO[element];
          const isSelected = selected === element;

          return (
            <button
              key={element}
              onClick={() => onSelect(element)}
              className={`
                p-3 rounded-lg border-2 transition-all duration-200
                flex flex-col items-center gap-1
                ${isSelected
                  ? 'border-[var(--primary)] bg-[var(--primary)]/20 scale-105'
                  : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--primary)]/50'
                }
              `}
            >
              <span className="text-2xl">{info.emoji}</span>
              <span className={`text-[10px] font-bold ${isSelected ? 'text-[var(--primary)]' : 'text-gray-300'}`}>
                {info.nameKo}
              </span>
            </button>
          );
        })}
      </div>

      {/* 선택된 속성 설명 */}
      {selected && (
        <div className="mt-3 p-2 bg-[var(--surface)] border border-[var(--border)] rounded-lg">
          <p className="text-[8px] text-gray-400 text-center">
            {ELEMENT_INFO[selected].emoji} {ELEMENT_INFO[selected].description}
          </p>
        </div>
      )}

      {/* 랜덤 버튼 */}
      <button
        onClick={() => {
          const randomElement = ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)];
          onSelect(randomElement);
        }}
        className="w-full mt-2 text-[8px] text-[var(--accent)] hover:underline"
      >
        🎲 랜덤 속성
      </button>
    </div>
  );
}
