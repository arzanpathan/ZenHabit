
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Sparkles, Zap, ChevronLeft, ChevronRight, Eye } from 'lucide-react';

const WEEKLY_QUOTES = [
  { text: "If you don't take risks, you can't create a future.", author: "Luffy", anime: "One Piece" },
  { text: "Even if things are painful, people should appreciate being alive.", author: "Yato", anime: "Noragami" },
  { text: "Hard work is worthless for those that don't believe in themselves.", author: "Naruto Uzumaki", anime: "Naruto" },
  { text: "I'll leave tomorrow's problems to tomorrow's me.", author: "Saitama", anime: "One Punch Man" },
  { text: "Set your heart ablaze! Go beyond your limits!", author: "Kyojuro Rengoku", anime: "Demon Slayer" },
  { text: "You can't sit around envying others. You have to change your own world.", author: "Shinichi Chiaki", anime: "Nodame Cantabile" },
  { text: "Human beings are strong because we can change ourselves.", author: "Saitama", anime: "One Punch Man" },
  { text: "A person grows up when he’s able to overcome hardships.", author: "Jiraiya", anime: "Naruto" },
  { text: "It's not always possible to do what we want, but it's important to believe.", author: "Might Guy", anime: "Naruto" },
  { text: "Push through the pain. Giving up hurts more.", author: "Vegeta", anime: "Dragon Ball Z" },
  { text: "No matter how many people you lose, you have no choice but to go on.", author: "Tanjiro", anime: "Demon Slayer" },
  { text: "Giving up is what kills people.", author: "Alucard", anime: "Hellsing" },
  { text: "The world isn't perfect. That's what makes it beautiful.", author: "Roy Mustang", anime: "FMA" },
  { text: "I am the master of my fate, I am the captain of my soul.", author: "Hokuto", anime: "Fist of North Star" },
  { text: "Don't believe in yourself. Believe in the me who believes in you!", author: "Kamina", anime: "Gurren Lagann" },
  { text: "Power is not will, it is the phenomenon of making things happen.", author: "Madara Uchiha", anime: "Naruto" },
  { text: "Whatever you lose, you'll find it again. But what you throw away is gone.", author: "Kenshin Himura", anime: "Rurouni Kenshin" },
  { text: "If you don't like your destiny, don't accept it.", author: "Naruto Uzumaki", anime: "Naruto" },
  { text: "To know sorrow is not tempting. To know joy is not tempting.", author: "Pain", anime: "Naruto" },
  { text: "My emotions are not a burden. They are my strength.", author: "Mob", anime: "Mob Psycho 100" },
  { text: "In times like this, it's okay to run away and breathe.", author: "Reigen Arataka", anime: "Mob Psycho 100" }
];

const DailyMantra: React.FC = () => {
  const [currentQuotes, setCurrentQuotes] = useState<typeof WEEKLY_QUOTES>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasAscended, setHasAscended] = useState(false);
  const [readIndices, setReadIndices] = useState<Set<number>>(new Set([0]));
  const autoSlideTimer = useRef<number | null>(null);

  useEffect(() => {
    const dayOfWeek = new Date().getDay();
    const startIdx = dayOfWeek * 3;
    setCurrentQuotes(WEEKLY_QUOTES.slice(startIdx, startIdx + 3));
    const lastAscent = localStorage.getItem('last_ascent_date');
    const today = new Date().toISOString().split('T')[0];
    if (lastAscent === today) setHasAscended(true);
  }, []);

  const nextQuote = useCallback(() => {
    setActiveIndex(prev => {
      const next = (prev + 1) % 3;
      setReadIndices(r => new Set(r).add(next));
      return next;
    });
  }, []);

  const prevQuote = useCallback(() => {
    setActiveIndex(prev => (prev - 1 + 3) % 3);
  }, []);

  useEffect(() => {
    if (hasAscended) return;
    autoSlideTimer.current = window.setInterval(nextQuote, 10000);
    return () => { if (autoSlideTimer.current) clearInterval(autoSlideTimer.current); };
  }, [hasAscended, nextQuote]);

  const handleAscend = () => {
    if (hasAscended || readIndices.size < 3) return;
    setHasAscended(true);
    localStorage.setItem('last_ascent_date', new Date().toISOString().split('T')[0]);
    if (autoSlideTimer.current) clearInterval(autoSlideTimer.current);
  };

  if (currentQuotes.length === 0) return null;
  const current = currentQuotes[activeIndex];

  return (
    <div className={`bento-card rounded-[2.5rem] md:rounded-[3rem] p-6 md:p-8 mb-6 md:mb-10 transition-all duration-1000 overflow-hidden relative ${hasAscended ? 'aura-pulse border-indigo-500/40' : 'border-amber-500/20'}`}>
      <div className="absolute top-0 left-0 w-full h-1 bg-slate-900 flex">
        {[0, 1, 2].map(i => (
          <div key={i} className={`flex-grow h-full transition-all duration-1000 ${readIndices.has(i) ? 'bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.6)]' : 'bg-transparent'}`} />
        ))}
      </div>

      <div className="flex items-center justify-between mb-4 mt-2">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500"><Sparkles size={20} /></div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 block">DAILY INSPIRATION</span>
            <span className="text-[8px] font-bold text-slate-600 uppercase">Quote {activeIndex + 1} of 3</span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
            <Eye size={14} className={readIndices.size === 3 ? "text-emerald-500" : "text-slate-600"} />
            <span className={`text-[9px] font-black uppercase tracking-widest ${readIndices.size === 3 ? 'text-emerald-400' : 'text-slate-500'}`}>{readIndices.size}/3 Read</span>
        </div>
      </div>

      {/* STRICT FIXED HEIGHT CONTAINER: Prevents content below from shifting */}
      <div className="h-[140px] md:h-[160px] flex flex-col justify-center overflow-hidden">
        <div className="w-full transition-all duration-500" key={activeIndex}>
            <p className="mantra-text text-lg md:text-2xl font-black italic text-white leading-tight tracking-tight mb-4 line-clamp-3">
              "{current.text}"
            </p>
            <div className="flex items-center space-x-3">
                <div className="w-1 h-5 md:h-6 bg-amber-500/40 rounded-full" />
                <div>
                    <p className="text-[10px] md:text-[11px] font-black text-amber-500 uppercase tracking-widest leading-none">{current.author}</p>
                    <p className="text-[8px] md:text-[9px] font-bold text-slate-600 uppercase tracking-tighter mt-0.5">{current.anime}</p>
                </div>
            </div>
        </div>
      </div>

      <div className="flex items-center justify-between mt-6">
        <div className="flex space-x-2">
            <button onClick={prevQuote} className="w-10 h-10 md:w-11 md:h-11 rounded-xl md:rounded-2xl bento-card flex items-center justify-center text-slate-400 hover:text-white active:scale-90 transition-all"><ChevronLeft size={18} /></button>
            <button onClick={nextQuote} className="w-10 h-10 md:w-11 md:h-11 rounded-xl md:rounded-2xl bento-card flex items-center justify-center text-slate-400 hover:text-white active:scale-90 transition-all"><ChevronRight size={18} /></button>
        </div>
        <button onClick={handleAscend} disabled={hasAscended || readIndices.size < 3} className={`flex items-center space-x-3 px-6 md:px-8 py-3 rounded-xl md:rounded-2xl font-black text-[9px] md:text-[10px] uppercase tracking-widest transition-all duration-700 ${hasAscended ? 'bg-emerald-500 text-white shadow-xl shadow-emerald-500/30' : readIndices.size === 3 ? 'bg-white text-black hover:scale-105 active:scale-95' : 'bg-slate-900 text-slate-700 cursor-not-allowed border border-white/5'}`}>
            <Zap size={14} />
            <span>{hasAscended ? 'Focus Mode' : readIndices.size < 3 ? 'Continue...' : 'Complete'}</span>
        </button>
      </div>
    </div>
  );
};

export default DailyMantra;
