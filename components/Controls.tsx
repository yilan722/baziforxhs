import React from 'react';
import { Language } from '../types';

interface ControlsProps {
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  onGenerate: () => void;
  isLoading: boolean;
  language: Language;
  onCopy: () => void;
  isCopied: boolean;
  showCopyButton: boolean;
}

const Controls: React.FC<ControlsProps> = ({ 
  selectedDate, 
  onDateChange, 
  onGenerate, 
  isLoading, 
  language,
  onCopy,
  isCopied,
  showCopyButton
}) => {
  const t = {
    pickDate: language === 'zh' ? '选择日期:' : 'Pick Date:',
    divining: language === 'zh' ? '推算中...' : 'Divining...',
    consult: language === 'zh' ? '开始推算' : 'Consult the Oracles',
    copyAll: language === 'zh' ? '一键复制' : 'Copy All',
    copied: language === 'zh' ? '已复制!' : 'Copied!',
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) {
      // Create date at noon to avoid timezone rolling issues with simple strings
      const date = new Date(e.target.value + 'T12:00:00');
      onDateChange(date);
    }
  };

  const dateStr = selectedDate.toISOString().split('T')[0];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sticky top-0 z-10">
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-3 w-full sm:w-auto">
                <label htmlFor="date-picker" className="font-bold text-gray-700 whitespace-nowrap">
                    <i className="fa-regular fa-calendar mr-2"></i>
                    {t.pickDate}
                </label>
                <input 
                    type="date" 
                    id="date-picker"
                    value={dateStr}
                    onChange={handleDateChange}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-500 w-full sm:w-auto"
                />
            </div>
            
            <div className="flex w-full sm:w-auto gap-3">
              {showCopyButton && (
                  <button
                      onClick={onCopy}
                      className={`w-full sm:w-auto px-6 py-3 rounded-lg font-bold shadow-md transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2 ${
                          isCopied
                              ? 'bg-green-600 text-white'
                              : 'bg-gray-600 hover:bg-gray-700 text-white'
                      }`}
                  >
                      <i className={`fa-solid ${isCopied ? 'fa-check' : 'fa-clipboard'}`}></i>
                      {isCopied ? t.copied : t.copyAll}
                  </button>
              )}

              <button 
                  onClick={onGenerate}
                  disabled={isLoading}
                  className={`w-full sm:w-auto px-8 py-3 rounded-lg font-bold text-white shadow-md transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2
                      ${isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700'}
                  `}
              >
                  {isLoading ? (
                      <>
                          <i className="fa-solid fa-circle-notch fa-spin"></i>
                          {t.divining}
                      </>
                  ) : (
                      <>
                          <i className="fa-solid fa-scroll"></i>
                          {t.consult}
                      </>
                  )}
              </button>
            </div>
        </div>
    </div>
  );
};

export default Controls;
