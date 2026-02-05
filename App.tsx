
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Habit, UserStats } from './types';
import HabitList from './components/HabitList';
import StatsBoard from './components/StatsBoard';
import VoiceAssistant from './components/VoiceAssistant';
import DailyMantra from './components/DailyMantra';
import SettingsOverlay from './components/SettingsOverlay';
import { Layout, PieChart, Settings, Cloud, RefreshCw, Trophy, Star } from 'lucide-react';

const STORAGE_KEY = 'zenhabit_v3_data';
const STATS_KEY = 'zenhabit_v3_stats';

const DEFAULT_HABITS: Habit[] = [
  { id: '1', name: 'Wake Up & Stretch', targetType: 'boolean', dailyProgress: {}, soulFire: 0, completedDates: [], auraColor: '#6366f1', startDate: new Date().toISOString().split('T')[0] },
  { id: '2', name: 'Drink Morning Water', targetType: 'boolean', dailyProgress: {}, soulFire: 0, completedDates: [], auraColor: '#38bdf8', startDate: new Date().toISOString().split('T')[0] },
  { id: '3', name: 'Focused Work/Study', targetType: 'numeric', numericTarget: 4, dailyProgress: {}, soulFire: 0, completedDates: [], auraColor: '#8b5cf6', startDate: new Date().toISOString().split('T')[0] },
  { id: '4', name: 'Mid-day Water Break', targetType: 'boolean', dailyProgress: {}, soulFire: 0, completedDates: [], auraColor: '#0ea5e9', startDate: new Date().toISOString().split('T')[0] },
  { id: '5', name: 'Reading Books', targetType: 'numeric', numericTarget: 15, dailyProgress: {}, soulFire: 0, completedDates: [], auraColor: '#10b981', startDate: new Date().toISOString().split('T')[0] },
  { id: '6', name: 'Healthy Meal', targetType: 'boolean', dailyProgress: {}, soulFire: 0, completedDates: [], auraColor: '#f59e0b', startDate: new Date().toISOString().split('T')[0] },
  { id: '7', name: 'Exercise / Walk', targetType: 'numeric', numericTarget: 30, dailyProgress: {}, soulFire: 0, completedDates: [], auraColor: '#f43f5e', startDate: new Date().toISOString().split('T')[0] },
  { id: '8', name: 'Evening Tidying', targetType: 'boolean', dailyProgress: {}, soulFire: 0, completedDates: [], auraColor: '#ec4899', startDate: new Date().toISOString().split('T')[0] }
];

const App: React.FC = () => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({ xp: 0, level: 1, totalSoulEnergy: 0 });
  const [activeTab, setActiveTab] = useState<'habits' | 'stats'>('habits');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [googleConnected, setGoogleConnected] = useState(false);
  const [globalPulse, setGlobalPulse] = useState(65);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    const pulseInterval = setInterval(() => {
        setGlobalPulse(p => Math.min(100, Math.max(40, p + (Math.random() * 4 - 2))));
    }, 5000);

    const savedHabits = localStorage.getItem(STORAGE_KEY);
    const savedStats = localStorage.getItem(STATS_KEY);
    
    if (savedHabits) {
        try {
            const parsed = JSON.parse(savedHabits);
            if (!parsed || parsed.length === 0) setHabits(DEFAULT_HABITS);
            else setHabits(parsed);
        } catch(e) {
            setHabits(DEFAULT_HABITS);
        }
    } else {
        setHabits(DEFAULT_HABITS);
    }

    if (savedStats) {
        try {
            setUserStats(JSON.parse(savedStats));
        } catch(e) {
            setUserStats({ xp: 0, level: 1, totalSoulEnergy: 0 });
        }
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(pulseInterval);
    };
  }, []);

  useEffect(() => {
    if (habits.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
    }
    localStorage.setItem(STATS_KEY, JSON.stringify(userStats));
  }, [habits, userStats]);

  const awardXP = useCallback((amount: number) => {
    setUserStats(prev => {
        const newXP = prev.xp + amount;
        const nextLevelXP = prev.level * 1000;
        if (newXP >= nextLevelXP) {
            return { ...prev, xp: newXP - nextLevelXP, level: prev.level + 1, totalSoulEnergy: prev.totalSoulEnergy + amount };
        }
        return { ...prev, xp: newXP, totalSoulEnergy: prev.totalSoulEnergy + amount };
    });
  }, []);

  const toggleHabit = useCallback((id: string, date: string) => {
    setHabits(prev => prev.map(habit => {
      if (habit.id === id) {
        const isCompleted = habit.completedDates.includes(date);
        if (!isCompleted) awardXP(150);
        const newDates = isCompleted ? habit.completedDates.filter(d => d !== date) : [...habit.completedDates, date];
        const newProgress = { ...habit.dailyProgress };
        newProgress[date] = isCompleted ? 0 : (habit.targetType === 'boolean' ? 1 : (habit.numericTarget || 1));
        return { ...habit, completedDates: newDates, dailyProgress: newProgress };
      }
      return habit;
    }));
  }, [awardXP]);

  const updateProgress = useCallback((id: string, date: string, amount: number) => {
    setHabits(prev => prev.map(habit => {
      if (habit.id === id) {
        const currentVal = habit.dailyProgress[date] || 0;
        const newVal = Math.max(0, currentVal + amount);
        const newProgress = { ...habit.dailyProgress, [date]: newVal };
        const isNowCompleted = habit.numericTarget ? newVal >= habit.numericTarget : newVal >= 1;
        const wasCompleted = habit.completedDates.includes(date);
        if (isNowCompleted && !wasCompleted) awardXP(150);
        let newDates = [...habit.completedDates];
        if (isNowCompleted && !wasCompleted) newDates.push(date);
        else if (!isNowCompleted && wasCompleted) newDates = newDates.filter(d => d !== date);
        return { ...habit, dailyProgress: newProgress, completedDates: newDates };
      }
      return habit;
    }));
  }, [awardXP]);

  const addHabit = useCallback((name: string, auraColor: string, type: 'boolean' | 'numeric', targetVal?: number) => {
    const newHabit: Habit = {
      id: Date.now().toString(),
      name,
      targetType: type,
      numericTarget: targetVal,
      dailyProgress: {},
      soulFire: 0,
      completedDates: [],
      auraColor,
      startDate: new Date().toISOString().split('T')[0],
      notificationsEnabled: true
    };
    setHabits(prev => [...prev, newHabit]);
    awardXP(50);
  }, [awardXP]);

  const updateHabit = useCallback((id: string, updates: Partial<Habit>) => {
    setHabits(prev => prev.map(h => h.id === id ? { ...h, ...updates } : h));
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
  }, []);

  const toggleGoogleCalendar = useCallback(() => {
    setGoogleConnected(prev => !prev);
    if (!googleConnected) {
      setIsSyncing(true);
      setTimeout(() => setIsSyncing(false), 2000);
    }
  }, [googleConnected]);

  const todayStr = new Date().toISOString().split('T')[0];

  const todayCompletionRate = useMemo(() => {
    if (habits.length === 0) return 0;
    const completedCount = habits.filter(h => h.completedDates.includes(todayStr)).length;
    return Math.round((completedCount / habits.length) * 100);
  }, [habits, todayStr]);

  return (
    <div className="h-[100dvh] w-screen flex flex-col md:flex-row bg-[#05080f] overflow-hidden selection:bg-indigo-500/30 safe-top">
      <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-30 transition-all duration-1000" 
           style={{ background: `radial-gradient(circle at 50% 50%, ${todayCompletionRate > 50 ? 'rgba(99, 102, 241, 0.15)' : 'rgba(30, 41, 59, 0.1)'} 0%, transparent 70%)` }}>
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-600/30 blur-[100px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-rose-600/20 blur-[100px]" />
      </div>

      <nav className="fixed bottom-0 left-0 w-full h-[72px] md:relative md:h-full md:w-24 bg-black/40 backdrop-blur-3xl border-t md:border-t-0 md:border-r border-white/5 flex md:flex-col items-center justify-around md:justify-start py-0 md:py-12 z-50 pb-[env(safe-area-inset-bottom)] md:pb-12">
        <div className="hidden md:flex items-center justify-center w-14 h-14 rounded-3xl bg-white shadow-2xl shadow-white/10 mb-12 relative group cursor-pointer transition-transform hover:scale-105 active:scale-95">
          <Trophy className="text-black" size={28} strokeWidth={2.5} />
          <div className="absolute -top-1 -right-1 bg-amber-500 text-white text-[8px] font-black w-5 h-5 rounded-full flex items-center justify-center ring-4 ring-[#05080f]">
            {userStats.level}
          </div>
        </div>
        <button onClick={() => setActiveTab('habits')} className={`p-3 md:p-4 rounded-2xl md:rounded-3xl transition-all ${activeTab === 'habits' ? 'text-white bg-white/10 scale-110 shadow-lg' : 'text-slate-600 hover:text-white'}`}>
          <Layout size={24} md:size={28} strokeWidth={2.5} />
        </button>
        <button onClick={() => setActiveTab('stats')} className={`p-3 md:p-4 rounded-2xl md:rounded-3xl transition-all ${activeTab === 'stats' ? 'text-white bg-white/10 scale-110 shadow-lg' : 'text-slate-600 hover:text-white'}`}>
          <PieChart size={24} md:size={28} strokeWidth={2.5} />
        </button>
        <div className="hidden md:block flex-grow" />
        <button onClick={() => setShowSettings(true)} className={`p-3 md:p-4 rounded-2xl md:rounded-3xl transition-colors ${showSettings ? 'text-white bg-white/10' : 'text-slate-600 hover:text-white'}`}>
          <Settings size={24} md:size={28} strokeWidth={2.5} />
        </button>
      </nav>

      <div className="flex-grow flex flex-col h-full overflow-hidden relative z-10">
        <header className="px-6 py-6 md:px-14 md:py-10 flex items-center justify-between shrink-0 pt-[calc(env(safe-area-inset-top)+1rem)] md:pt-10">
          <div className="flex flex-col">
            <div className="flex items-center space-x-3 mb-1">
                <h1 className="text-2xl md:text-5xl font-black text-white tracking-tighter uppercase select-none">ZENHABIT</h1>
                <div className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-white text-black text-[7px] md:text-[8px] font-black uppercase tracking-widest shadow-lg">
                    <Star size={10} className="fill-black" />
                    <span>Lvl {userStats.level}</span>
                </div>
            </div>
            <div className="w-32 md:w-64 h-1.5 bg-white/5 rounded-full mt-2 overflow-hidden border border-white/5">
                <div className="h-full bg-indigo-500 transition-all duration-1000 shadow-[0_0_10px_rgba(99,102,241,0.5)]" 
                     style={{ width: `${(userStats.xp / (userStats.level * 1000)) * 100}%` }} />
            </div>
          </div>
          <div className="flex items-center space-x-3 md:space-x-4">
              <div className="hidden lg:flex flex-col items-end">
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Global Activity</span>
                <div className="flex items-center space-x-2 mt-1">
                    <div className="w-24 h-1 bg-slate-900 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500 animate-pulse transition-all duration-1000" style={{ width: `${globalPulse}%` }} />
                    </div>
                    <span className="text-[9px] font-black text-amber-500">{Math.round(globalPulse)}%</span>
                </div>
              </div>
              <button onClick={() => setIsSyncing(true)} disabled={!isOnline || isSyncing} className={`w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bento-card flex items-center justify-center transition-all ${isSyncing ? 'text-indigo-400' : 'text-slate-500 hover:text-white'}`}>
                {isSyncing ? <RefreshCw className="animate-spin" size={18} /> : <Cloud size={18} />}
              </button>
          </div>
        </header>

        <main className="flex-grow overflow-y-auto px-6 pb-24 md:px-14 md:pb-14 custom-scrollbar">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'habits' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-12">
                <div className="lg:col-span-8">
                  <DailyMantra />
                  <HabitList 
                    habits={habits} 
                    onToggle={toggleHabit} 
                    onUpdateProgress={updateProgress}
                    onDelete={deleteHabit}
                    onAdd={addHabit}
                    onUpdateHabit={updateHabit}
                  />
                </div>
                <div className="lg:col-span-4">
                  <StatsBoard habits={habits} />
                </div>
              </div>
            ) : (
              <div className="bento-card rounded-[2.5rem] md:rounded-[3rem] p-6 md:p-16">
                <StatsBoard habits={habits} detailed />
              </div>
            )}
          </div>
        </main>
      </div>

      <SettingsOverlay isOpen={showSettings} onClose={() => setShowSettings(false)} googleConnected={googleConnected} onToggleGoogle={toggleGoogleCalendar} notificationsAllowed={true} onRequestNotifications={() => {}} isSyncing={isSyncing} />
      <VoiceAssistant userStats={userStats} habits={habits} onToggleHabit={toggleHabit} onAddHabit={(name, color) => addHabit(name, color || '#6366f1', 'boolean')} />
    </div>
  );
};

export default App;
