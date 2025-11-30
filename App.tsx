import React, { useState } from 'react';
import Header from './components/Header';
import Controls from './components/Controls';
import FortuneCard from './components/FortuneCard';
import { generateFortunes } from './services/geminiService';
import { FortuneResult, Language, Strength } from './types';

const App: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [language, setLanguage] = useState<Language>('zh'); // Default to Chinese
  const [loading, setLoading] = useState<boolean>(false);
  const [fortunes, setFortunes] = useState<FortuneResult[]>([]);
  const [dailyInfo, setDailyInfo] = useState<{yearPillar: string, monthPillar: string, dayPillar: string, generalMood: string} | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const stemOrder = ['Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji', 'Geng', 'Xin', 'Ren', 'Gui'];
  const sortFortunes = (fortunesToSort: FortuneResult[]) => {
      return [...fortunesToSort].sort((a, b) => {
          const indexA = stemOrder.indexOf(a.stem);
          const indexB = stemOrder.indexOf(b.stem);
          if (indexA === indexB) {
              return a.strength === Strength.STRONG ? -1 : 1;
          }
          return indexA - indexB;
      });
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setFortunes([]);
    setIsCopied(false);

    try {
      const onProgressCallback = (newFortune: FortuneResult) => {
        setFortunes(prevFortunes => sortFortunes([...prevFortunes, newFortune]));
      };

      const { dailyInfo: newDailyInfo } = await generateFortunes(
        selectedDate, 
        language,
        onProgressCallback
      );
      setDailyInfo(newDailyInfo);

    } catch (err: any) {
      let friendlyMessage = language === 'zh' 
        ? "生成运势失败。星象可能尚未对齐。" 
        : "Failed to generate fortunes. The stars may not be aligned.";
        
      if (err.message && (err.message.includes('500') || err.message.includes('xhr error') || err.message.includes('Rpc failed'))) {
        friendlyMessage = language === 'zh'
          ? "AI 连接暂时出现问题，请检查网络并重试。"
          : "A temporary connection issue occurred with the AI oracle. Please check your network and try again.";
      } else if (err.message) {
        friendlyMessage = err.message;
      }
      setError(friendlyMessage);
      setFortunes([]);
      setDailyInfo(undefined);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!dailyInfo || fortunes.length < 20) return;

    const t = {
      date: language === 'zh' ? '日期' : 'Date',
      pillars: language === 'zh' ? '天干地支' : 'Pillars',
      year: language === 'zh' ? '年柱' : 'Year',
      month: language === 'zh' ? '月柱' : 'Month',
      day: language === 'zh' ? '日柱' : 'Day',
      mood: language === 'zh' ? '今日心情' : 'General Mood',
      forecasts: language === 'zh' ? '--- 每日运势 ---' : '--- Daily Forecasts ---',
      strong: language === 'zh' ? '身强' : 'Strong',
      weak: language === 'zh' ? '身弱' : 'Weak',
    }

    const dateDisplay = language === 'zh'
      ? selectedDate.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })
      : selectedDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    
    let textToCopy = `[${t.date}]: ${dateDisplay}\n`;
    textToCopy += `[${t.pillars}]:\n`;
    textToCopy += `${t.year}: ${dailyInfo.yearPillar}\n`;
    textToCopy += `${t.month}: ${dailyInfo.monthPillar}\n`;
    textToCopy += `${t.day}: ${dailyInfo.dayPillar}\n`;
    textToCopy += `[${t.mood}]: "${dailyInfo.generalMood}"\n\n`;
    textToCopy += `${t.forecasts}\n\n`;

    fortunes.forEach(fortune => {
      const strengthLabel = fortune.strength === Strength.STRONG ? t.strong : t.weak;
      textToCopy += `【${fortune.chineseStem} - ${strengthLabel}】\n`;
      textToCopy += `${fortune.content}\n\n`;
    });

    navigator.clipboard.writeText(textToCopy.trim()).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2500);
    }).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  };
  
  return (
    <div className="min-h-screen bg-gray-50 pb-20 font-sans text-gray-800">
      <Header 
        date={selectedDate} 
        dailyInfo={dailyInfo} 
        language={language}
        onLanguageChange={setLanguage}
      />
      
      <Controls 
        selectedDate={selectedDate} 
        onDateChange={setSelectedDate} 
        onGenerate={handleGenerate}
        isLoading={loading}
        language={language}
        onCopy={handleCopy}
        isCopied={isCopied}
        showCopyButton={!loading && fortunes.length === 20}
      />

      <main className="max-w-7xl mx-auto px-4 mt-4">
        
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-sm mb-8 animate-fade-in">
            <div className="flex items-center justify-between">
                <div className="flex items-center">
                    <i className="fa-solid fa-triangle-exclamation mr-3 text-xl"></i>
                    <p>{error}</p>
                </div>
                <button 
                    onClick={handleGenerate}
                    className="bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-4 rounded text-sm transition-colors flex items-center gap-2"
                >
                    <i className="fa-solid fa-rotate-right"></i>
                    {language === 'zh' ? '重试' : 'Retry'}
                </button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && fortunes.length === 0 && !error && (
            <div className="text-center py-20 opacity-60">
                <i className="fa-solid fa-compass text-6xl mb-4 text-gray-300"></i>
                <h2 className="text-2xl font-serif text-gray-400">
                  {language === 'zh' ? '准备就绪' : 'Ready to Consult'}
                </h2>
                <p className="mt-2 text-gray-500">
                  {language === 'zh' ? '请选择日期并点击“开始推算”以生成20种命局运势。' : 'Select a date and click "Consult the Oracles" to generate the 20 forecasts.'}
                </p>
            </div>
        )}

        {/* Loading State Skeleton is shown when loading AND fortunes array is empty */}
        {loading && fortunes.length === 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-pulse">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        )}

        {/* Results Grid - shown as soon as the first fortune arrives */}
        {fortunes.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {fortunes.map((fortune) => (
              <FortuneCard 
                key={`${fortune.stem}-${fortune.strength}`} 
                fortune={fortune} 
                language={language}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="text-center py-8 text-gray-400 text-sm mt-12">
        {/* FIX: Corrected function call to get the current year. */}
        <p>&copy; {new Date().getFullYear()} BaZi Agent. Powered by Gemini API.</p>
      </footer>
    </div>
  );
};

export default App;
