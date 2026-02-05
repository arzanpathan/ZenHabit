
import React from 'react';
import { X, Bell, Calendar, ShieldCheck, RefreshCw, LogOut, ChevronRight, Zap } from 'lucide-react';

interface SettingsOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  googleConnected: boolean;
  onToggleGoogle: () => void;
  notificationsAllowed: boolean;
  onRequestNotifications: () => void;
  isSyncing: boolean;
}

const SettingsOverlay: React.FC<SettingsOverlayProps> = ({
  isOpen,
  onClose,
  googleConnected,
  onToggleGoogle,
  notificationsAllowed,
  onRequestNotifications,
  isSyncing
}) => {
  if (!isOpen) return null;

  const handleNotificationRequest = () => {
    if ("Notification" in window) {
      Notification.requestPermission().then(permission => {
        if (permission === "granted") {
           onRequestNotifications();
        }
      });
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-10 bg-black/95 backdrop-blur-2xl animate-in fade-in duration-300">
      <div className="absolute inset-0" onClick={onClose} />
      
      <div className="relative w-full max-w-4xl h-full max-h-[700px] bento-card rounded-[2.5rem] md:rounded-[3.5rem] overflow-hidden flex flex-col md:flex-row animate-in zoom-in-95 duration-300 shadow-[0_0_120px_rgba(0,0,0,0.9)] border-white/5">
        
        {/* Left Sidebar */}
        <div className="w-full md:w-72 bg-slate-900/60 border-b md:border-b-0 md:border-r border-white/5 p-8 flex flex-col">
          <div className="flex items-center space-x-4 mb-12">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Zap className="text-white fill-white" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-white tracking-tighter uppercase">Settings</h3>
              <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">App Control</p>
            </div>
          </div>

          <nav className="space-y-2 flex-grow">
            <button className="w-full flex items-center justify-between p-4 rounded-2xl bg-white/5 text-white shadow-sm border border-white/5">
                <span className="text-[11px] font-black uppercase tracking-widest">Main Options</span>
                <ChevronRight size={14} className="text-indigo-400" />
            </button>
          </nav>

          <button onClick={() => { if(confirm("This will delete all your tasks and stats. Are you sure?")) { localStorage.clear(); window.location.reload(); } }} className="mt-auto flex items-center space-x-3 p-4 text-rose-500/60 hover:text-rose-500 transition-colors">
            <LogOut size={18} />
            <span className="text-[10px] font-black uppercase tracking-widest">Reset All Data</span>
          </button>
        </div>

        {/* Right Content */}
        <div className="flex-grow p-6 md:p-12 overflow-y-auto custom-scrollbar">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-black text-white uppercase">Preferences</h2>
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">Customize your experience</p>
            </div>
            <button onClick={onClose} className="p-3 bg-slate-900 rounded-2xl text-slate-500 hover:text-white transition-all">
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6">
            
            {/* Google Calendar Card */}
            <div className={`p-8 rounded-[2rem] border transition-all duration-500 relative overflow-hidden ${googleConnected ? 'bg-blue-500/10 border-blue-500/30' : 'bg-slate-900/50 border-white/5'}`}>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                <div className="flex items-start space-x-6">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${googleConnected ? 'bg-blue-500 text-white shadow-xl shadow-blue-500/20' : 'bg-slate-800 text-slate-500'}`}>
                    <Calendar size={28} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-white uppercase tracking-tight">Sync Cloud</h4>
                    <p className="text-xs text-slate-400 font-medium max-w-sm mt-1 leading-relaxed">
                      Connect your account to sync tasks across all your devices.
                    </p>
                    {googleConnected && (
                       <div className="flex items-center space-x-2 mt-4 text-[9px] font-black text-blue-400 uppercase tracking-widest">
                          <RefreshCw size={12} className={isSyncing ? 'animate-spin' : ''} />
                          <span>Status: Online</span>
                       </div>
                    )}
                  </div>
                </div>
                <button 
                  onClick={onToggleGoogle}
                  className={`px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all whitespace-nowrap ${googleConnected ? 'bg-rose-500/10 text-rose-500' : 'bg-white text-black hover:scale-105 shadow-xl shadow-white/5'}`}
                >
                  {googleConnected ? 'Disconnect' : 'Connect Account'}
                </button>
              </div>
            </div>

            {/* Notifications Card */}
            <div className={`p-8 rounded-[2rem] border transition-all duration-500 ${notificationsAllowed ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-slate-900/50 border-white/5'}`}>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex items-start space-x-6">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${notificationsAllowed ? 'bg-emerald-500 text-white shadow-xl shadow-emerald-500/20' : 'bg-slate-800 text-slate-500'}`}>
                    <Bell size={28} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-white uppercase tracking-tight">Smart Reminders</h4>
                    <p className="text-xs text-slate-400 font-medium max-w-sm mt-1 leading-relaxed">
                      Receive gentle nudges on your phone to keep your streaks alive.
                    </p>
                  </div>
                </div>
                {notificationsAllowed ? (
                  <div className="flex items-center space-x-2 bg-emerald-500/10 px-6 py-3 rounded-xl border border-emerald-500/20">
                    <ShieldCheck size={18} className="text-emerald-500" />
                    <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Enabled</span>
                  </div>
                ) : (
                  <button 
                    onClick={handleNotificationRequest}
                    className="px-8 py-4 rounded-2xl bg-indigo-500 text-white font-black uppercase tracking-widest text-[10px] hover:scale-105 transition-all shadow-xl shadow-indigo-500/20"
                  >
                    Enable Notifications
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsOverlay;
