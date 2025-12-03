import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { sendPastoralChatMessage } from '../services/geminiService';
import { Send, User, Bot, Loader2, Sparkles } from 'lucide-react';

export const BotChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: 'Peace be with you. I am here to listen, offer biblical wisdom, or pray with you. What is on your mind today?' }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const SUGGESTIONS = [
    "I'm feeling anxious",
    "How do I pray?",
    "Explain grace",
    "Verse for strength"
  ];

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    const history = messages.map(m => ({ role: m.role, text: m.text }));
    const responseText = await sendPastoralChatMessage(history, text);
    
    const botMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: responseText };
    setMessages(prev => [...prev, botMsg]);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-full w-full max-w-md mx-auto pb-20 relative bg-stone-50 dark:bg-stone-950 transition-colors">
      {/* Header */}
      <div className="px-6 py-4 bg-white dark:bg-stone-900 sticky top-0 border-b border-stone-100 dark:border-stone-800 shadow-sm z-10 flex items-center space-x-3 transition-colors">
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-400 to-orange-400 flex items-center justify-center shadow-md">
           <Bot className="w-6 h-6 text-white" />
        </div>
        <div>
           <h2 className="text-lg font-serif font-bold text-stone-800 dark:text-stone-100">Pastoral Guide</h2>
           <p className="text-xs text-stone-500 dark:text-stone-400 font-medium">AI Biblical Companion</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}>
            <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
              {msg.role === 'model' && (
                 <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center bg-amber-100 dark:bg-amber-900/50 border border-amber-200 dark:border-amber-800">
                    <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                 </div>
              )}
              <div 
                className={`px-5 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-stone-800 dark:bg-stone-100 text-white dark:text-stone-900 rounded-br-none' 
                    : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-200 border border-stone-100 dark:border-stone-800 rounded-bl-none'
                }`}
              >
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start animate-pulse">
             <div className="flex max-w-[85%] flex-row items-end gap-2">
                <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center bg-amber-100 dark:bg-amber-900/50 border border-amber-200 dark:border-amber-800">
                  <Bot className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                </div>
                <div className="px-4 py-3 bg-white dark:bg-stone-900 border border-stone-100 dark:border-stone-800 rounded-2xl rounded-bl-none shadow-sm flex items-center space-x-2">
                   <div className="flex space-x-1">
                      <div className="w-1.5 h-1.5 bg-stone-400 rounded-full animate-bounce delay-0"></div>
                      <div className="w-1.5 h-1.5 bg-stone-400 rounded-full animate-bounce delay-75"></div>
                      <div className="w-1.5 h-1.5 bg-stone-400 rounded-full animate-bounce delay-150"></div>
                   </div>
                </div>
             </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white dark:bg-stone-900 border-t border-stone-100 dark:border-stone-800 absolute bottom-[60px] left-0 right-0 z-20 transition-colors">
        {/* Suggestions */}
        {messages.length < 3 && !isLoading && (
           <div className="flex space-x-2 overflow-x-auto no-scrollbar mb-3 px-1">
             {SUGGESTIONS.map(s => (
               <button 
                 key={s}
                 onClick={() => handleSend(s)}
                 className="whitespace-nowrap px-3 py-1.5 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-full text-xs font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-700 hover:border-stone-300 transition-colors"
               >
                 {s}
               </button>
             ))}
           </div>
        )}
        
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex items-center space-x-2 bg-stone-50 dark:bg-stone-800 rounded-full p-1.5 pl-4 border border-stone-200 dark:border-stone-700 focus-within:ring-2 focus-within:ring-amber-500/20 focus-within:border-amber-500 transition-all"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm text-stone-800 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 h-10"
          />
          <button 
            type="submit"
            disabled={isLoading || !input.trim()}
            className="w-10 h-10 bg-stone-900 dark:bg-stone-100 rounded-full flex items-center justify-center text-white dark:text-stone-900 disabled:opacity-50 hover:bg-stone-800 dark:hover:bg-stone-200 transition-colors shadow-md"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};