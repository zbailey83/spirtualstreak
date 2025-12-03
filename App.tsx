import React, { useState, useEffect } from 'react';
import { Home, Users, MessageSquare, Award, X, Sun, Moon } from 'lucide-react';
import { DailyVerse } from './components/DailyVerse';
import { CommunityFeed } from './components/CommunityFeed';
import { BotChat } from './components/BotChat';
import { UserStats, Verse, PrayerRequest } from './types';

// Mock Data
const MOCK_VERSE: Verse = {
  reference: "Philippians 4:6-7",
  text: "Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God.",
  version: "NIV"
};

const INITIAL_REQUESTS: PrayerRequest[] = [
  { id: '1', author: 'Sarah M.', content: 'Please pray for my mother upcoming surgery. She is very anxious.', category: 'Healing', timestamp: Date.now(), prayerCount: 12, isPrayedByMe: false },
  { id: '2', author: 'David K.', content: 'Seeking guidance for a new job opportunity. I need clarity.', category: 'Guidance', timestamp: Date.now(), prayerCount: 5, isPrayedByMe: false },
  { id: '3', author: 'Grace L.', content: 'Thanking God for a safe delivery of our baby boy!', category: 'Thanksgiving', timestamp: Date.now(), prayerCount: 24, isPrayedByMe: true },
];

const INITIAL_STATS: UserStats = {
  streak: 12,
  totalCheckins: 45,
  prayersSaid: 128,
  level: 1,
  xp: 40,
  nextLevelXp: 100,
  lastCheckInDate: null
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'home' | 'community' | 'chat'>('home');
  const [userStats, setUserStats] = useState<UserStats>(INITIAL_STATS);
  const [prayerRequests, setPrayerRequests] = useState<PrayerRequest[]>(INITIAL_REQUESTS);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Modal State
  const [showLevelUp, setShowLevelUp] = useState(false);

  // Dark Mode Effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  // Handle XP Gain & Level Up Logic
  const addXp = (amount: number) => {
    setUserStats(prev => {
      let newXp = prev.xp + amount;
      let newLevel = prev.level;
      let newNextLevelXp = prev.nextLevelXp;
      let leveledUp = false;

      if (newXp >= prev.nextLevelXp) {
        newXp = newXp - prev.nextLevelXp;
        newLevel += 1;
        newNextLevelXp = Math.floor(prev.nextLevelXp * 1.5);
        leveledUp = true;
      }

      if (leveledUp) {
        setTimeout(() => setShowLevelUp(true), 500); // Slight delay for effect
      }

      return {
        ...prev,
        xp: newXp,
        level: newLevel,
        nextLevelXp: newNextLevelXp
      };
    });
  };

  const handleCheckIn = (xpReward: number) => {
    setUserStats(prev => ({
      ...prev,
      streak: prev.streak + 1,
      totalCheckins: prev.totalCheckins + 1,
      lastCheckInDate: new Date().toDateString()
    }));
    addXp(xpReward);
  };

  const handleAddRequest = (content: string, category: PrayerRequest['category']) => {
    const newReq: PrayerRequest = {
      id: Date.now().toString(),
      author: 'You',
      content,
      category,
      timestamp: Date.now(),
      prayerCount: 0,
      isPrayedByMe: false
    };
    setPrayerRequests([newReq, ...prayerRequests]);
    addXp(20); // Reward for posting
  };

  const handlePray = (id: string) => {
    setPrayerRequests(prev => prev.map(req => {
      if (req.id === id) {
        const newStatus = !req.isPrayedByMe;
        if (newStatus) {
           setUserStats(s => ({ ...s, prayersSaid: s.prayersSaid + 1 }));
           addXp(5); // Small reward for praying
        } else {
           setUserStats(s => ({ ...s, prayersSaid: Math.max(0, s.prayersSaid - 1) }));
        }
        return {
          ...req,
          isPrayedByMe: newStatus,
          prayerCount: newStatus ? req.prayerCount + 1 : req.prayerCount - 1
        };
      }
      return req;
    }));
  };

  return (
    <div className="h-full w-full bg-stone-50 dark:bg-stone-950 flex flex-col font-sans text-stone-900 dark:text-stone-100 relative transition-colors duration-300">
      
      {/* App Header */}
      <header className="shrink-0 h-14 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md border-b border-stone-200 dark:border-stone-800 flex justify-between items-center px-4 sticky top-0 z-40 transition-colors duration-300">
        <div className="flex items-center space-x-2">
           <div className="w-8 h-8 bg-gradient-to-tr from-amber-400 to-orange-500 rounded-lg flex items-center justify-center text-white font-bold font-serif text-lg shadow-sm">
             L
           </div>
           <span className="text-lg font-serif font-bold text-stone-800 dark:text-stone-100 tracking-tight">Lumina</span>
        </div>
        <button 
          onClick={toggleDarkMode}
          className="p-2 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors"
        >
           {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </header>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden relative">
        {activeTab === 'home' && (
          <DailyVerse 
            verse={MOCK_VERSE} 
            stats={userStats} 
            onCheckIn={handleCheckIn} 
          />
        )}
        {activeTab === 'community' && (
          <CommunityFeed 
            requests={prayerRequests} 
            onAddRequest={handleAddRequest} 
            onPray={handlePray} 
          />
        )}
        {activeTab === 'chat' && (
          <BotChat />
        )}
      </div>

      {/* Level Up Modal Overlay */}
      {showLevelUp && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-300">
           <div className="bg-white dark:bg-stone-900 rounded-[2rem] p-8 w-full max-w-sm text-center shadow-2xl animate-in zoom-in-95 duration-300 relative overflow-hidden border border-stone-100 dark:border-stone-800">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500"></div>
              <button onClick={() => setShowLevelUp(false)} className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 dark:hover:text-stone-300">
                <X className="w-5 h-5" />
              </button>
              
              <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                <Award className="w-10 h-10 text-amber-500" />
              </div>
              
              <h2 className="text-2xl font-serif font-bold text-stone-800 dark:text-stone-100 mb-2">Divine Progress!</h2>
              <p className="text-stone-500 dark:text-stone-400 mb-6">You've reached <span className="text-amber-600 dark:text-amber-400 font-bold">Level {userStats.level}</span>. Keep growing in faith.</p>
              
              <button 
                onClick={() => setShowLevelUp(false)}
                className="w-full py-3 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-xl font-bold shadow-lg active:scale-95 transition-transform"
              >
                Continue Journey
              </button>
           </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <nav className="h-[70px] bg-white dark:bg-stone-900 border-t border-stone-100 dark:border-stone-800 flex justify-around items-center px-4 z-50 shrink-0 safe-area-bottom shadow-[0_-5px_20px_rgba(0,0,0,0.03)] transition-colors duration-300">
        <button 
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center justify-center w-16 h-full space-y-1.5 transition-all duration-300 ${activeTab === 'home' ? 'text-amber-600 dark:text-amber-400 -translate-y-1' : 'text-stone-400 dark:text-stone-500'}`}
        >
          <Home className={`w-6 h-6 ${activeTab === 'home' ? 'fill-current' : ''}`} strokeWidth={activeTab === 'home' ? 2 : 2} />
          <span className={`text-[10px] font-bold uppercase tracking-wider transition-opacity ${activeTab === 'home' ? 'opacity-100' : 'opacity-0 hidden'}`}>Daily</span>
        </button>
        
        <button 
          onClick={() => setActiveTab('community')}
          className={`flex flex-col items-center justify-center w-16 h-full space-y-1.5 transition-all duration-300 ${activeTab === 'community' ? 'text-amber-600 dark:text-amber-400 -translate-y-1' : 'text-stone-400 dark:text-stone-500'}`}
        >
          <Users className={`w-6 h-6 ${activeTab === 'community' ? 'fill-current' : ''}`} strokeWidth={activeTab === 'community' ? 2 : 2} />
          <span className={`text-[10px] font-bold uppercase tracking-wider transition-opacity ${activeTab === 'community' ? 'opacity-100' : 'opacity-0 hidden'}`}>Pray</span>
        </button>

        <button 
          onClick={() => setActiveTab('chat')}
          className={`flex flex-col items-center justify-center w-16 h-full space-y-1.5 transition-all duration-300 ${activeTab === 'chat' ? 'text-amber-600 dark:text-amber-400 -translate-y-1' : 'text-stone-400 dark:text-stone-500'}`}
        >
          <MessageSquare className={`w-6 h-6 ${activeTab === 'chat' ? 'fill-current' : ''}`} strokeWidth={activeTab === 'chat' ? 2 : 2} />
          <span className={`text-[10px] font-bold uppercase tracking-wider transition-opacity ${activeTab === 'chat' ? 'opacity-100' : 'opacity-0 hidden'}`}>Guide</span>
        </button>
      </nav>
    </div>
  );
};

export default App;