import React, { useState } from 'react';
import { PrayerRequest } from '../types';
import { Heart, Plus, X } from 'lucide-react';

interface CommunityFeedProps {
  requests: PrayerRequest[];
  onAddRequest: (content: string, category: PrayerRequest['category']) => void;
  onPray: (id: string) => void;
}

interface FloatingHeart {
  id: number;
  x: number;
  y: number;
}

export const CommunityFeed: React.FC<CommunityFeedProps> = ({ requests, onAddRequest, onPray }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [newRequestText, setNewRequestText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<PrayerRequest['category']>('General');
  
  // Local state for animation
  const [floatingHearts, setFloatingHearts] = useState<FloatingHeart[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRequestText.trim()) return;
    onAddRequest(newRequestText, selectedCategory);
    setNewRequestText("");
    setIsFormOpen(false);
  };

  const handlePrayClick = (e: React.MouseEvent, reqId: string) => {
    onPray(reqId);
    
    // Add floating heart animation
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const newHeart = {
      id: Date.now(),
      x: e.clientX - 10, // approximate center relative to click
      y: rect.top,
    };
    
    setFloatingHearts(prev => [...prev, newHeart]);
    
    // Cleanup heart after animation
    setTimeout(() => {
      setFloatingHearts(prev => prev.filter(h => h.id !== newHeart.id));
    }, 1000);
  };

  const categoryColor = (cat: string) => {
    switch (cat) {
      case 'Healing': return 'bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-900';
      case 'Guidance': return 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900';
      case 'Thanksgiving': return 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900';
      default: return 'bg-stone-50 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border-stone-100 dark:border-stone-800';
    }
  };

  return (
    <div className="flex flex-col h-full w-full max-w-md mx-auto relative pb-24">
      
      {/* Floating Hearts Overlay */}
      {floatingHearts.map(heart => (
         <div 
           key={heart.id}
           className="fixed pointer-events-none z-50 animate-float-up"
           style={{ left: heart.x, top: heart.y }}
         >
           <Heart className="w-6 h-6 fill-rose-500 text-rose-500 drop-shadow-sm" />
         </div>
      ))}

      {/* Header */}
      <div className="px-6 py-5 bg-white/90 dark:bg-stone-900/90 backdrop-blur-xl sticky top-0 z-10 border-b border-stone-100 dark:border-stone-800 flex justify-between items-end shadow-sm transition-colors">
        <div>
           <h2 className="text-2xl font-serif font-bold text-stone-800 dark:text-stone-100 leading-none">Prayer Wall</h2>
           <p className="text-xs text-stone-500 dark:text-stone-400 font-medium mt-1">Join the community in prayer</p>
        </div>
        <div className="flex -space-x-2">
           {[1,2,3].map(i => (
             <div key={i} className="w-6 h-6 rounded-full border-2 border-white dark:border-stone-900 bg-stone-200 dark:bg-stone-700 flex items-center justify-center text-[8px] font-bold text-stone-500 dark:text-stone-300">
                {String.fromCharCode(64+i)}
             </div>
           ))}
           <div className="w-6 h-6 rounded-full border-2 border-white dark:border-stone-900 bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-[8px] font-bold text-stone-400 dark:text-stone-500">
             +142
           </div>
        </div>
      </div>

      {/* Feed */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        {requests.map((req) => (
          <div key={req.id} className="bg-white dark:bg-stone-900 p-5 rounded-[1.5rem] shadow-sm border border-stone-100 dark:border-stone-800 transition-all active:scale-[0.98]">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-stone-100 to-stone-200 dark:from-stone-700 dark:to-stone-800 flex items-center justify-center text-sm font-bold text-stone-600 dark:text-stone-300 shadow-inner">
                  {req.author.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-bold text-stone-800 dark:text-stone-200">{req.author}</p>
                  <p className="text-[10px] text-stone-400 dark:text-stone-500 font-medium uppercase tracking-wide">2h ago</p>
                </div>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${categoryColor(req.category)}`}>
                {req.category}
              </span>
            </div>
            
            <p className="text-stone-700 dark:text-stone-300 text-sm leading-relaxed mb-4 pl-1">
              {req.content}
            </p>

            <div className="flex items-center justify-between">
              <button 
                onClick={(e) => handlePrayClick(e, req.id)}
                className={`group flex items-center space-x-2 text-xs font-bold px-4 py-2 rounded-full transition-all duration-300 ${req.isPrayedByMe ? 'bg-rose-50 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 ring-1 ring-rose-100 dark:ring-rose-800' : 'bg-stone-50 dark:bg-stone-800 text-stone-500 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-700'}`}
              >
                <Heart className={`w-4 h-4 transition-transform group-active:scale-125 ${req.isPrayedByMe ? 'fill-rose-500 text-rose-500' : 'text-stone-400 dark:text-stone-500'}`} />
                <span>{req.isPrayedByMe ? 'Prayed' : 'I prayed'}</span>
              </button>
              
              <div className="text-xs text-stone-400 dark:text-stone-500 font-medium flex items-center space-x-1 bg-stone-50 dark:bg-stone-800 px-2 py-1 rounded-md">
                <Heart className="w-3 h-3 fill-stone-300 dark:fill-stone-600 text-stone-300 dark:text-stone-600" />
                <span>{req.prayerCount}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* FAB - Add Request */}
      <button 
        onClick={() => setIsFormOpen(true)}
        className="absolute bottom-24 right-6 w-14 h-14 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-full shadow-2xl shadow-stone-400/50 dark:shadow-stone-900/50 flex items-center justify-center hover:scale-105 active:scale-95 transition-all z-20 group"
      >
        <Plus className="w-6 h-6 group-hover:rotate-90 transition-transform duration-300" />
      </button>

      {/* Modal Form */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-stone-900 w-full max-w-md rounded-[2rem] p-6 shadow-2xl animate-in slide-in-from-bottom-10 duration-300 relative border border-stone-100 dark:border-stone-800">
            <button 
               onClick={() => setIsFormOpen(false)}
               className="absolute top-4 right-4 p-2 bg-stone-100 dark:bg-stone-800 rounded-full text-stone-500 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-xl font-serif font-bold text-stone-800 dark:text-stone-100 mb-6">New Request</h3>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-3">
                <label className="text-xs font-bold text-stone-400 uppercase tracking-wider block">Category</label>
                <div className="flex flex-wrap gap-2">
                  {(['General', 'Healing', 'Guidance', 'Thanksgiving'] as const).map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${selectedCategory === cat ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 shadow-md transform scale-105' : 'bg-stone-50 dark:bg-stone-800 text-stone-500 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-700'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="space-y-3">
                <label className="text-xs font-bold text-stone-400 uppercase tracking-wider block">Your Prayer</label>
                <textarea
                  value={newRequestText}
                  onChange={(e) => setNewRequestText(e.target.value)}
                  placeholder="Share what's on your heart..."
                  className="w-full p-4 bg-stone-50 dark:bg-stone-800 rounded-2xl border-none focus:ring-2 focus:ring-amber-500/20 text-sm h-32 resize-none placeholder:text-stone-300 dark:placeholder:text-stone-600 text-stone-800 dark:text-stone-100"
                />
              </div>

              <button 
                type="submit" 
                className="w-full py-4 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-2xl font-bold text-sm shadow-xl active:scale-95 transition-transform"
              >
                Post to Community
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};