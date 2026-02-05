
import React, { useMemo, useState } from 'react';
import { Habit } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { Activity, Star, Flame, Zap, BarChart3 } from 'lucide-react';

interface StatsBoardProps {
  habits: Habit[];
  detailed?: boolean;
}

type TimeFrame = 'WEEK' | 'MONTH' | 'YEAR';

const StatsBoard: React.FC<StatsBoardProps> = ({ habits, detailed = false }) => {
  const [timeFrame, setTimeFrame] = useState<TimeFrame>('WEEK');

  const stats = useMemo(() => {
    if (habits.length === 0) return { completionRate: 0, totalCompletions: 0, bestStreak: 0 };
    
    const daysToLookBack = timeFrame === 'WEEK' ? 7 : timeFrame === 'MONTH' ? 30 : 365;
    const now = new Date();
    let completionsInPeriod = 0;

    habits.forEach(h => {
      h.completedDates.forEach(dateStr => {
        const d = new Date(dateStr);
        const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 3600 * 24));
        if (diffDays >= 0 && diffDays < daysToLookBack) {
          completionsInPeriod++;
        }
      });
    });

    const totalPossible = habits.length * daysToLookBack;
    const rate = totalPossible > 0 ? Math.min(100, Math.round((completionsInPeriod / totalPossible) * 100)) : 0;
    const bestStreak = Math.max(...habits.map(h => h.soulFire || 0), 0);
    
    return { completionRate: rate, totalCompletions: completionsInPeriod, bestStreak };
  }, [habits, timeFrame]);

  const individualHabitStats = useMemo(() => {
    const daysToLookBack = timeFrame === 'WEEK' ? 7 : timeFrame === 'MONTH' ? 30 : 365;
    const now = new Date();
    
    return habits.map(habit => {
        let completions = 0;
        habit.completedDates.forEach(dateStr => {
            const d = new Date(dateStr);
            const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 3600 * 24));
            if (diffDays >= 0 && diffDays < daysToLookBack) completions++;
        });
        const rate = Math.round((completions / daysToLookBack) * 100);
        return { ...habit, periodCompletions: completions, periodRate: rate };
    });
  }, [habits, timeFrame]);

  const chartData = useMemo(() => {
    if (habits.length === 0) return [];
    const now = new Date();
    const data = [];

    if (timeFrame === 'YEAR') {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      months.forEach((m, i) => {
        const count = habits.reduce((acc, h) => acc + h.completedDates.filter(d => {
            const date = new Date(d);
            return date.getMonth() === i && date.getFullYear() === now.getFullYear();
        }).length, 0);
        data.push({ name: m, score: count });
      });
    } else {
      const limit = timeFrame === 'WEEK' ? 7 : 30;
      for (let i = limit - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(now.getDate() - i);
        const dStr = d.toISOString().split('T')[0];
        const count = habits.reduce((acc, h) => acc + (h.completedDates.includes(dStr) ? 1 : 0), 0);
        data.push({ 
            name: timeFrame === 'WEEK' ? d.toLocaleDateString('en-US', { weekday: 'short' }) : d.getDate().toString(), 
            score: count 
        });
      }
    }
    return data;
  }, [habits, timeFrame]);

  if (detailed) {
      return (
        <div className="flex flex-col space-y-8 animate-in fade-in duration-500 pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 px-1">
                <div>
                    <h2 className="text-2xl md:text-3xl font-black text-white uppercase">Growth Stats</h2>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Your journey over time</p>
                </div>
                <div className="flex bg-slate-900/80 rounded-2xl p-1 border border-white/5 overflow-x-auto no-scrollbar">
                    {(['WEEK', 'MONTH', 'YEAR'] as TimeFrame[]).map(tf => (
                        <button
                            key={tf}
                            onClick={() => setTimeFrame(tf)}
                            className={`px-4 md:px-5 py-2 rounded-xl text-[9px] md:text-[10px] font-black tracking-widest transition-all whitespace-nowrap ${timeFrame === tf ? 'bg-white text-black shadow-lg scale-105' : 'text-slate-500 hover:text-white'}`}
                        >
                            {tf}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
                <div className="bento-card rounded-[2rem] p-5 md:p-6 border-l-4 border-l-indigo-500">
                    <p className="text-[9px] font-black text-indigo-400 mb-1 uppercase tracking-widest">Total Done</p>
                    <p className="text-3xl md:text-4xl font-black text-white">{stats.totalCompletions}</p>
                </div>
                <div className="bento-card rounded-[2rem] p-5 md:p-6 border-l-4 border-l-emerald-500">
                    <p className="text-[9px] font-black text-emerald-400 mb-1 uppercase tracking-widest">Success Rate</p>
                    <p className="text-3xl md:text-4xl font-black text-white">{stats.completionRate}%</p>
                </div>
                <div className="bento-card rounded-[2rem] p-5 md:p-6 border-l-4 border-l-orange-500">
                    <p className="text-[9px] font-black text-orange-400 mb-1 uppercase tracking-widest">Best Streak</p>
                    <p className="text-3xl md:text-4xl font-black text-white">{stats.bestStreak}d</p>
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex items-center space-x-2 px-1">
                    <BarChart3 size={18} className="text-amber-400" />
                    <h3 className="text-[10px] md:text-xs font-black text-white uppercase tracking-[0.2em]">Habit Breakdown</h3>
                </div>
                <div className="grid grid-cols-1 gap-4">
                    {individualHabitStats.map(habit => (
                        <div key={habit.id} className="bento-card rounded-[1.75rem] md:rounded-[2rem] p-5 md:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                            <div className="flex items-center space-x-4 min-w-0">
                                <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${habit.auraColor}20`, color: habit.auraColor, border: `1px solid ${habit.auraColor}40` }}>
                                    <Activity size={20} />
                                </div>
                                <div className="min-w-0">
                                    <h4 className="font-black text-white text-base md:text-lg truncate">{habit.name}</h4>
                                    <p className="text-[8px] md:text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">
                                        {habit.periodCompletions} completions
                                    </p>
                                </div>
                            </div>

                            <div className="flex-grow lg:max-w-md w-full">
                                <div className="flex justify-between items-end mb-1.5 px-1">
                                    <span className="text-[8px] md:text-[9px] font-black text-slate-600 uppercase tracking-widest">Progress</span>
                                    <span className="text-xs md:text-sm font-black text-white" style={{ color: habit.auraColor }}>{habit.periodRate}%</span>
                                </div>
                                <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5">
                                    <div 
                                        className="h-full transition-all duration-1000 ease-out" 
                                        style={{ width: `${habit.periodRate}%`, backgroundColor: habit.auraColor, boxShadow: `0 0 10px ${habit.auraColor}60` }} 
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="bento-card rounded-[2.5rem] p-6 md:p-8 flex flex-col items-center justify-center">
        <div className="relative w-32 h-32 md:w-40 md:h-40">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={[{ value: stats.completionRate }, { value: Math.max(0.1, 100 - stats.completionRate) }]}
                innerRadius={window.innerWidth < 768 ? 45 : 60}
                outerRadius={window.innerWidth < 768 ? 55 : 80}
                paddingAngle={4}
                dataKey="value"
                startAngle={90}
                endAngle={450}
                stroke="none"
              >
                <Cell fill="#6366f1" />
                <Cell fill="#1e293b" />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl md:text-4xl font-black text-white tracking-tighter">{stats.completionRate}%</span>
            <span className="text-[8px] md:text-[9px] uppercase font-black text-slate-500 tracking-widest mt-0.5 md:mt-1">DONE TODAY</span>
          </div>
        </div>
      </div>
      
      <div className="bento-card rounded-2xl md:rounded-3xl p-5 md:p-6 flex items-center justify-between border-l-4 border-l-orange-500 group">
         <div className="flex items-center space-x-3">
            <Flame className="text-orange-500" size={18} />
            <span className="text-[9px] md:text-xs font-black uppercase tracking-widest text-slate-400">Top Streak</span>
         </div>
         <span className="text-lg md:text-xl font-black text-white">{stats.bestStreak}d</span>
      </div>

      <div className="bento-card rounded-2xl md:rounded-3xl p-5 md:p-6 flex items-center justify-between border-l-4 border-l-indigo-500 group">
         <div className="flex items-center space-x-3">
            <Zap className="text-indigo-400" size={18} />
            <span className="text-[9px] md:text-xs font-black uppercase tracking-widest text-slate-400">Total Done</span>
         </div>
         <span className="text-lg md:text-xl font-black text-white">{stats.totalCompletions}</span>
      </div>
    </div>
  );
};

export default StatsBoard;
