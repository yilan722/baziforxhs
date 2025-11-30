import React from 'react';
import { DailyPillars, Language } from '../types';

interface HeaderProps {
  date: Date;
  dailyInfo?: {
    yearPillar: string;
    monthPillar: string;
    dayPillar: string;
    generalMood: string;
  };
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

const Header: React.FC<HeaderProps> = ({ date, dailyInfo, language, onLanguageChange }) => {
  const t = {
    title: language === 'zh' ? '每日八字运势' : 'Daily BaZi Agent',
    subtitle: language === 'zh' 
      ? '探索五行奥秘，揭示二十种命局的每日运程。' 
      : 'Unlocking the secrets of the Five Elements for the 20 Types of Destiny.',
    year: language === 'zh' ? '年' : 'Year',
    month: language === 'zh' ? '月' : 'Month',
    day: language === 'zh' ? '日' : 'Day'
  };

  // Format date based on language
  const dateDisplay = language === 'zh'
    ? date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })
    : date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <header className="w-full bg-mystic-dark text-white py-8 px-4 shadow-lg border-b-4 border-amber-500 relative">
      <div className="absolute top-4 right-4 flex bg-white/10 rounded-lg p-1 border border-white/20">
        <button 
          onClick={() => onLanguageChange('en')}
          className={`px-3 py-1 text-xs font-bold rounded transition-colors ${language === 'en' ? 'bg-amber-500 text-white' : 'text-gray-300 hover:text-white'}`}
        >
          EN
        </button>
        <button 
          onClick={() => onLanguageChange('zh')}
          className={`px-3 py-1 text-xs font-bold rounded transition-colors ${language === 'zh' ? 'bg-amber-500 text-white' : 'text-gray-300 hover:text-white'}`}
        >
          中文
        </button>
      </div>

      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 mt-4 md:mt-0">
        <div className="text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-serif tracking-wider text-amber-400 mb-2">
            <i className="fa-solid fa-yin-yang mr-3 animate-spin-slow"></i>
            {t.title}
          </h1>
          <p className="text-gray-300 text-sm md:text-base opacity-80 max-w-lg">
             {t.subtitle}
          </p>
        </div>

        {dailyInfo && (
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20 flex flex-col items-center md:items-end w-full md:w-auto">
            <div className="text-amber-300 font-bold text-lg mb-1">
              {dateDisplay}
            </div>
            <div className="flex gap-4 text-sm font-mono text-white mb-2">
              <span className="flex flex-col items-center">
                <span className="text-xs text-gray-400">{t.year}</span>
                <span className="font-bold text-lg">{dailyInfo.yearPillar}</span>
              </span>
              <span className="flex flex-col items-center">
                <span className="text-xs text-gray-400">{t.month}</span>
                <span className="font-bold text-lg">{dailyInfo.monthPillar}</span>
              </span>
              <span className="flex flex-col items-center">
                <span className="text-xs text-gray-400">{t.day}</span>
                <span className="font-bold text-lg">{dailyInfo.dayPillar}</span>
              </span>
            </div>
            <p className="text-xs text-gray-300 italic max-w-xs text-center md:text-right">"{dailyInfo.generalMood}"</p>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;