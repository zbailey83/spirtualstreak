import React, { useState, useEffect, useRef } from 'react';
import { Verse, ReflectionContent, UserStats } from '../types';
import { generateDailyReflection } from '../services/geminiService';
import { Check, Share2, Sparkles, Flame, ChevronRight, Lock, Trophy } from 'lucide-react';

interface DailyVerseProps {
  verse: Verse;
  stats: UserStats;
  onCheckIn: (xp: number) => void;
}

export const DailyVerse: React.FC<DailyVerseProps> = ({ verse, stats, onCheckIn }) => {
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [reflection, setReflection] = useState<ReflectionContent | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<0 | 1 | 2>(0); // 0: Thought, 1: Prayer, 2: Action

  // Hold to pray logic
  const [isHolding, setIsHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const holdIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const HOLD_DURATION = 1500; // ms

  useEffect(() => {
    const today = new Date().toDateString();
    if (stats.lastCheckInDate === today) {
      setIsCheckedIn(true);
      if (!reflection) handleLoadReflection();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stats.lastCheckInDate]);

  const handleLoadReflection = async () => {
    setLoading(true);
    const content = await generateDailyReflection(verse.text, verse.reference);
    setReflection(content);
    setLoading(false);
  };

  const handleShare = async () => {
    const textToShare = reflection 
      ? `Daily Reflection on ${verse.reference}:\n\n"${reflection.thought}"\n\nPrayer: ${reflection.prayer}`
      : `Reading ${verse.reference} on Lumina today.\n\n"${verse.text}"`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Lumina Daily Reflection',
          text: textToShare,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      navigator.clipboard.writeText(textToShare);
      alert('Reflection copied to clipboard!');
    }
  };

  const startHolding = () => {
    if (isCheckedIn) return;
    setIsHolding(true);
    const startTime = Date.now();
    
    holdIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const newProgress = Math.min((elapsed / HOLD_DURATION) * 100, 100);
      setProgress(newProgress);

      if (newProgress >= 100) {
        completeCheckIn();
      }
    }, 16);
  };

  const stopHolding = () => {
    if (isCheckedIn) return;
    setIsHolding(false);
    setProgress(0);
    if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
  };

  const completeCheckIn = () => {
    if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    setIsCheckedIn(true);
    setProgress(100);
    setIsHolding(false);
    onCheckIn(50); // 50 XP
    handleLoadReflection();
  };

  // Calculate Level Progress
  const xpPercentage = Math.min((stats.xp / stats.nextLevelXp) * 100, 100);

  return (
    <div className="flex flex-col h-full w-full max-w-md mx-auto p-4 space-y-6 overflow-y-auto no-scrollbar pb-24">
      
      {/* Stats Header */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-sm border border-stone-100 dark:border-stone-800 p-4 transition-colors">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-800 dark:to-amber-900 flex items-center justify-center border border-amber-200 dark:border-amber-700">
               <span className="text-amber-800 dark:text-amber-200 font-bold text-sm">Lvl {stats.level}</span>
            </div>
            <div>
              <p className="text-xs text-stone-400 font-bold uppercase tracking-wider">Faith Journey</p>
              <p className="text-sm font-bold text-stone-800 dark:text-stone-200">{stats.xp} / {stats.nextLevelXp} XP</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 bg-stone-50 dark:bg-stone-800 px-3 py-1.5 rounded-full border border-stone-100 dark:border-stone-700">
            <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
            <span className="text-sm font-bold text-stone-700 dark:text-stone-300">{stats.streak} Day Streak</span>
          </div>
        </div>
        {/* XP Bar */}
        <div className="h-2 w-full bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-amber-400 to-amber-600 transition-all duration-1000 ease-out rounded-full"
            style={{ width: `${xpPercentage}%` }}
          />
        </div>
      </div>

      {/* Main Verse Card */}
      <div className="relative group perspective-1000">
        <div className="bg-white dark:bg-stone-900 rounded-[2rem] shadow-xl border border-stone-100 dark:border-stone-800 overflow-hidden relative transition-all duration-500">
          {/* Decorative gradients */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-100/30 dark:bg-amber-900/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-stone-100/50 dark:bg-stone-800/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>
          
          <div className="p-8 text-center space-y-8 relative z-10">
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-[10px] font-bold rounded-full tracking-widest uppercase">
              <Sparkles className="w-3 h-3" />
              <span>Daily Word</span>
            </div>
            
            <div className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-serif text-stone-800 dark:text-stone-100 leading-normal">
                "{verse.text}"
              </h2>
              <p className="text-stone-500 dark:text-stone-400 font-medium tracking-wide text-sm uppercase">
                {verse.reference}
              </p>
            </div>

            {/* Interactive Button Area */}
            <div className="pt-2 h-20 flex items-center justify-center">
              {!isCheckedIn ? (
                <button 
                  onMouseDown={startHolding}
                  onMouseUp={stopHolding}
                  onMouseLeave={stopHolding}
                  onTouchStart={startHolding}
                  onTouchEnd={stopHolding}
                  className="relative group cursor-pointer focus:outline-none select-none touch-none"
                  style={{ WebkitTapHighlightColor: 'transparent' }}
                >
                  {/* Progress Ring SVG */}
                  <div className="w-20 h-20 relative">
                     <svg className="w-full h-full transform -rotate-90">
                       <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-stone-100 dark:text-stone-800" />
                       <circle 
                          cx="40" cy="40" r="36" 
                          stroke="currentColor" 
                          strokeWidth="4" 
                          fill="transparent" 
                          className="text-amber-500 transition-all duration-75 ease-linear"
                          strokeDasharray={226}
                          strokeDashoffset={226 - (226 * progress) / 100}
                          strokeLinecap="round"
                       />
                     </svg>
                     {/* Inner Button */}
                     <div className={`absolute inset-2 bg-stone-900 dark:bg-stone-100 rounded-full flex items-center justify-center transition-transform duration-200 ${isHolding ? 'scale-90' : 'scale-100'}`}>
                        <span className="text-xs font-bold text-white dark:text-stone-900 uppercase tracking-widest">Hold</span>
                     </div>
                     {/* Pulse effect while holding */}
                     {isHolding && (
                       <div className="absolute inset-0 rounded-full bg-amber-400 opacity-20 animate-pulse-ring"></div>
                     )}
                  </div>
                  <p className="text-[10px] text-stone-400 mt-2 font-medium tracking-wide">Hold to Reflect</p>
                </button>
              ) : (
                <div className="flex flex-col items-center animate-in zoom-in duration-500">
                  <div className="w-14 h-14 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-200 dark:shadow-green-900 mb-2">
                    <Check className="w-8 h-8 text-white" />
                  </div>
                  <p className="text-xs font-bold text-green-600 dark:text-green-400 uppercase tracking-wider">Completed</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reflection Cards (Unlocked) */}
      {isCheckedIn && (
        <div className="animate-slide-up space-y-4">
          <div className="flex justify-between items-end px-2">
            <div>
              <h3 className="text-lg font-serif font-bold text-stone-800 dark:text-stone-200">Your Reflection</h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">AI-generated spiritual insights</p>
            </div>
            {/* Tabs */}
            <div className="flex space-x-1 bg-stone-100 dark:bg-stone-800 p-1 rounded-lg">
              {[0, 1, 2].map((i) => (
                <div 
                  key={i} 
                  className={`w-2 h-2 rounded-full transition-colors ${activeTab === i ? 'bg-stone-800 dark:bg-stone-200' : 'bg-stone-300 dark:bg-stone-600'}`}
                />
              ))}
            </div>
          </div>

          {loading ? (
             <div className="h-64 bg-white dark:bg-stone-900 rounded-3xl p-8 shadow-sm border border-stone-100 dark:border-stone-800 flex flex-col justify-center items-center space-y-4 transition-colors">
               <Sparkles className="w-8 h-8 text-amber-400 animate-pulse" />
               <p className="text-sm text-stone-400 animate-pulse">Consulting scripture...</p>
             </div>
          ) : reflection ? (
            <div className="relative">
              <div className="bg-white dark:bg-stone-900 rounded-3xl shadow-lg border border-stone-100 dark:border-stone-800 overflow-hidden min-h-[280px] flex flex-col transition-colors">
                
                {/* Card Content */}
                <div className="flex-1 p-8 flex flex-col justify-center items-center text-center transition-opacity duration-300">
                   {activeTab === 0 && (
                     <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-4">
                        <span className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center mx-auto text-blue-600 dark:text-blue-400 mb-4">
                          <Sparkles className="w-6 h-6" />
                        </span>
                        <h4 className="text-xl font-serif text-stone-800 dark:text-stone-100">Thought</h4>
                        <p className="text-stone-600 dark:text-stone-300 leading-relaxed text-lg">"{reflection.thought}"</p>
                     </div>
                   )}
                   {activeTab === 1 && (
                     <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-4">
                        <span className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center mx-auto text-amber-600 dark:text-amber-400 mb-4">
                          <Flame className="w-6 h-6" />
                        </span>
                        <h4 className="text-xl font-serif text-stone-800 dark:text-stone-100">Prayer</h4>
                        <p className="text-stone-600 dark:text-stone-300 leading-relaxed italic text-lg">"{reflection.prayer}"</p>
                     </div>
                   )}
                   {activeTab === 2 && (
                     <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-4">
                        <span className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400 mb-4">
                          <Trophy className="w-6 h-6" />
                        </span>
                        <h4 className="text-xl font-serif text-stone-800 dark:text-stone-100">Action</h4>
                        <p className="text-stone-600 dark:text-stone-300 leading-relaxed text-lg">{reflection.actionItem}</p>
                     </div>
                   )}
                </div>

                {/* Navigation Footer */}
                <div className="p-4 border-t border-stone-50 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 flex justify-between items-center">
                  <button 
                    onClick={handleShare}
                    className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 p-2 transition-colors"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                  
                  {activeTab < 2 ? (
                    <button 
                      onClick={() => setActiveTab(prev => (prev + 1) as any)}
                      className="flex items-center space-x-2 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-5 py-2.5 rounded-full text-sm font-semibold shadow-lg hover:scale-105 transition-transform"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button 
                      onClick={() => setActiveTab(0)}
                      className="flex items-center space-x-2 bg-emerald-600 text-white px-5 py-2.5 rounded-full text-sm font-semibold shadow-lg shadow-emerald-200 dark:shadow-emerald-900 hover:scale-105 transition-transform"
                    >
                      <span>Restart</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
             <div className="h-64 bg-white dark:bg-stone-900 rounded-3xl p-8 border border-stone-100 dark:border-stone-800 flex flex-col justify-center items-center transition-colors">
               <p className="text-stone-400">Unable to load reflection.</p>
             </div>
          )}
        </div>
      )}
      
      {/* Locked State if not checked in */}
      {!isCheckedIn && (
        <div className="p-6 rounded-3xl border-2 border-dashed border-stone-200 dark:border-stone-800 flex flex-col items-center justify-center text-center space-y-2 opacity-60">
           <div className="w-10 h-10 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center mb-1">
              <Lock className="w-5 h-5 text-stone-400" />
           </div>
           <p className="text-sm font-bold text-stone-500 dark:text-stone-400">Daily Wisdom Locked</p>
           <p className="text-xs text-stone-400 dark:text-stone-500 max-w-[200px]">Complete your daily prayer check-in to unlock today's AI reflection.</p>
        </div>
      )}
    </div>
  );
};