
import React, { useState } from 'react';
import { Habit } from '../types';
import { Check, Plus, Minus, Trash2, Flame, Star, Target, Hash, X, Sparkles, Edit3 } from 'lucide-react';

interface HabitListProps {
  habits: Habit[];
  onToggle: (id: string, date: string) => void;
  onUpdateProgress: (id: string, date: string, amount: number) => void;
  onDelete: (id: string) => void;
  onAdd: (name: string, auraColor: string, type: 'boolean' | 'numeric', target?: number) => void;
  onUpdateHabit: (id: string, updates: Partial<Habit>) => void;
}

const COLORS = ['#6366f1', '#38bdf8', '#10b981', '#f43f5e', '#f59e0b', '#8b5cf6', '#ec4899'];

const HabitList: React.FC<HabitListProps> = ({ habits, onToggle, onUpdateProgress, onDelete, onAdd, onUpdateHabit }) => {
  const [newHabitName, setNewHabitName] = useState('');
  const [goalValue, setGoalValue] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [showOverlay, setShowOverlay] = useState(false);
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);
  
  const today = new Date().toISOString().split('T')[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newHabitName.trim()) {
      const numericVal = parseInt(goalValue);
      const isNumeric = !isNaN(numericVal) && goalValue.trim() !== '';

      if (editingHabitId) {
        onUpdateHabit(editingHabitId, {
          name: newHabitName.trim(),
          auraColor: selectedColor,
          targetType: isNumeric ? 'numeric' : 'boolean',
          numericTarget: isNumeric ? numericVal : undefined
        });
      } else {
        onAdd(
          newHabitName.trim(), 
          selectedColor, 
          isNumeric ? 'numeric' : 'boolean', 
          isNumeric ? numericVal : undefined
        );
      }
      
      resetForm();
    }
  };

  const resetForm = () => {
    setNewHabitName('');
    setGoalValue('');
    setSelectedColor(COLORS[0]);
    setEditingHabitId(null);
    setShowOverlay(false);
  };

  const handleEdit = (habit: Habit) => {
    setNewHabitName(habit.name);
    setGoalValue(habit.numericTarget ? habit.numericTarget.toString() : '');
    setSelectedColor(habit.auraColor);
    setEditingHabitId(habit.id);
    setShowOverlay(true);
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex items-center justify-between px-2">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tighter uppercase">Daily Habits</h2>
          <p className="text-slate-400 text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] mt-0.5">Stay consistent every day</p>
        </div>
        <button onClick={() => setShowOverlay(true)} className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-white text-black flex items-center justify-center shadow-xl hover:scale-105 active:scale-90 transition-all shadow-white/10 group">
          <Plus size={28} md:size={32} strokeWidth={3} className="group-hover:rotate-90 transition-transform" />
        </button>
      </div>

      <div className="grid gap-4">
        {habits.length === 0 && (
          <div className="bento-card rounded-[2rem] p-10 md:p-16 text-center border-dashed border-slate-800">
            <Star size={32} md:size={40} className="text-amber-500 mx-auto mb-4 animate-pulse" />
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] leading-relaxed">Add a task to start your journey.</p>
          </div>
        )}
        
        {habits.map(habit => {
          const currentVal = habit.dailyProgress[today] || 0;
          const targetVal = habit.numericTarget || 1;
          const isCompleted = habit.completedDates.includes(today);
          const progressPercent = Math.min(100, (currentVal / targetVal) * 100);
          const isStreak = (habit.soulFire || 0) >= 7;

          return (
            <div key={habit.id} className={`bento-card rounded-[1.75rem] md:rounded-[2rem] p-4 md:p-5 transition-all duration-500 relative overflow-hidden group ${isStreak ? 'ring-1 ring-white/10' : ''}`}>
              {habit.targetType === 'numeric' && <div className="absolute left-0 bottom-0 h-1 transition-all duration-1000 ease-out opacity-60" style={{ width: `${progressPercent}%`, backgroundColor: habit.auraColor }} />}

              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center space-x-3 md:space-x-4 min-w-0">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center shrink-0 transition-all" style={{ backgroundColor: `${habit.auraColor}15`, color: habit.auraColor, border: `1px solid ${habit.auraColor}30` }}>
                    {habit.targetType === 'numeric' ? <Hash size={18} /> : <Target size={18} />}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base md:text-lg font-bold text-white tracking-tight truncate leading-tight">
                        {habit.name}
                    </h3>
                    <div className="flex items-center space-x-2 md:space-x-3 mt-1">
                      <div className="flex items-center text-orange-400 text-[8px] md:text-[9px] font-black uppercase tracking-widest">
                        <Flame size={10} className="mr-0.5" />
                        {habit.soulFire || 0} Day Streak
                      </div>
                      {habit.targetType === 'numeric' && <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest px-2 py-0.5 rounded-full bg-white/5">Goal: {targetVal}</div>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 md:space-x-3 shrink-0">
                  <button onClick={() => handleEdit(habit)} className="p-2 text-slate-700 hover:text-white transition-colors md:opacity-0 group-hover:opacity-100">
                    <Edit3 size={16} />
                  </button>
                  {habit.targetType === 'numeric' ? (
                    <div className="flex items-center bg-slate-900/80 p-1 rounded-xl border border-white/5">
                      <button onClick={() => onUpdateProgress(habit.id, today, -1)} className="w-8 h-8 md:w-9 md:h-9 rounded-lg flex items-center justify-center text-slate-600 hover:text-white transition-colors"><Minus size={12} /></button>
                      <div className="w-6 md:w-8 text-center text-[10px] md:text-xs font-black text-white">{currentVal}</div>
                      <button onClick={() => onUpdateProgress(habit.id, today, 1)} className="w-8 h-8 md:w-9 md:h-9 rounded-lg flex items-center justify-center bg-white/5 text-white hover:bg-white/10 transition-all"><Plus size={12} /></button>
                    </div>
                  ) : (
                    <button onClick={() => onToggle(habit.id, today)} className={`w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center transition-all duration-300 border-2 ${isCompleted ? 'border-transparent scale-110' : 'bg-slate-900 border-slate-800'}`} style={isCompleted ? { backgroundColor: habit.auraColor } : {}}>
                      {isCompleted ? <Check size={20} md:size={24} strokeWidth={4} className="text-white" /> : <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />}
                    </button>
                  )}
                  <button onClick={() => onDelete(habit.id)} className="p-2 text-slate-800 hover:text-rose-500 transition-colors md:opacity-0 group-hover:opacity-100">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showOverlay && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/95 backdrop-blur-3xl animate-in fade-in duration-300 overflow-hidden">
          <div className="absolute inset-0" onClick={resetForm} />
          <div className="relative w-full max-w-lg bento-card rounded-[2.5rem] p-6 md:p-8 animate-in slide-in-from-bottom-10 duration-500 border-white/10">
              <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-xl md:text-2xl font-black text-white uppercase">{editingHabitId ? 'Edit Task' : 'New Task'}</h2>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">{editingHabitId ? 'Refine your routine' : 'Start a new daily commitment'}</p>
                </div>
                <button onClick={resetForm} className="p-2 bg-slate-900 rounded-xl text-slate-500 hover:text-white transition-all"><X size={18} /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest px-2">Task Name</label>
                    <input autoFocus type="text" value={newHabitName} onChange={(e) => setNewHabitName(e.target.value)} placeholder="e.g. Read 15 Pages" className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest px-2">Daily Goal (e.g. 15 for pages/mins)</label>
                    <input type="number" value={goalValue} onChange={(e) => setGoalValue(e.target.value)} placeholder="0" className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest px-2">Color Aura</label>
                    <div className="flex flex-wrap gap-3 justify-center py-2">
                        {COLORS.map(color => (
                            <button key={color} type="button" onClick={() => setSelectedColor(color)} className={`w-10 h-10 rounded-xl transition-all ${selectedColor === color ? 'ring-4 ring-white/20 scale-110 shadow-lg' : 'opacity-30 scale-90 hover:opacity-100'}`} style={{ backgroundColor: color }} />
                        ))}
                    </div>
                  </div>
                  <div className="pt-4">
                    <button type="submit" disabled={!newHabitName.trim()} className="w-full py-5 bg-white text-black rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-50 transition-all shadow-2xl active:scale-95 disabled:opacity-30">{editingHabitId ? 'Update Task' : 'Start Task'}</button>
                  </div>
              </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HabitList;
