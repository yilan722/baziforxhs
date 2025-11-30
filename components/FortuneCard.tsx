import React from 'react';
import { FortuneResult, ElementType, Strength, Language } from '../types';

interface FortuneCardProps {
  fortune: FortuneResult;
  language: Language;
}

const elementColors: Record<ElementType, string> = {
  [ElementType.WOOD]: 'border-wood text-green-900 bg-green-50',
  [ElementType.FIRE]: 'border-fire text-red-900 bg-red-50',
  [ElementType.EARTH]: 'border-earth text-yellow-900 bg-yellow-50',
  [ElementType.METAL]: 'border-metal text-slate-800 bg-slate-50',
  [ElementType.WATER]: 'border-water text-blue-900 bg-blue-50',
};

const elementIcon: Record<ElementType, string> = {
  [ElementType.WOOD]: 'fa-tree',
  [ElementType.FIRE]: 'fa-fire',
  [ElementType.EARTH]: 'fa-mountain',
  [ElementType.METAL]: 'fa-coins',
  [ElementType.WATER]: 'fa-water',
};

const FortuneCard: React.FC<FortuneCardProps> = ({ fortune, language }) => {
  const colorClass = elementColors[fortune.elementType];
  const iconClass = elementIcon[fortune.elementType];

  const t = {
    strong: language === 'zh' ? '身强' : 'Body Strong',
    weak: language === 'zh' ? '身弱' : 'Body Weak',
    daily: language === 'zh' ? '今日运势' : 'Daily Forecast'
  };

  return (
    <div className={`relative flex flex-col h-full rounded-xl border-t-4 shadow-sm hover:shadow-md transition-shadow duration-300 bg-white overflow-hidden ${colorClass}`}>
      <div className="p-5 flex-1">
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-2">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-lg shadow-sm
              ${fortune.elementType === ElementType.WOOD ? 'bg-wood' : ''}
              ${fortune.elementType === ElementType.FIRE ? 'bg-fire' : ''}
              ${fortune.elementType === ElementType.EARTH ? 'bg-earth' : ''}
              ${fortune.elementType === ElementType.METAL ? 'bg-metal' : ''}
              ${fortune.elementType === ElementType.WATER ? 'bg-water' : ''}
            `}>
              <i className={`fa-solid ${iconClass}`}></i>
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">
                {fortune.chineseStem} <span className="text-sm font-normal opacity-75">({fortune.stem})</span>
              </h3>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wide
                ${fortune.strength === Strength.STRONG 
                  ? 'bg-gray-800 text-white' 
                  : 'bg-gray-200 text-gray-700'}
              `}>
                {fortune.strength === Strength.STRONG ? t.strong : t.weak}
              </span>
            </div>
          </div>
        </div>
        
        <p className="text-sm leading-relaxed text-gray-700 font-sans border-t border-black/5 pt-3 mt-1 text-justify">
          {fortune.content}
        </p>
      </div>
      <div className="bg-black/5 px-4 py-2 text-[10px] uppercase tracking-widest text-gray-500 font-bold text-right">
        {t.daily}
      </div>
    </div>
  );
};

export default FortuneCard;