import React, { useState } from 'react';
import { 
  TrendingUp, 
  Lightbulb, 
  PenTool, 
  Repeat, 
  Sparkles, 
  Flame, 
  ArrowRight, 
  Store, 
  Zap, 
  Copy, 
  Check, 
  Bookmark,
  User,
  CheckCircle2,
  ShieldCheck,
  FileText,
  Save,
  LogIn
} from 'lucide-react';
import { UserAccount, UserProfile, Trend, SavedItem } from '../types';
import { PRESET_NICHES } from '../data/mockTrends';

interface DashboardViewProps {
  currentUser: UserAccount | null;
  userProfile: UserProfile;
  onUpdateProfile: (profile: Partial<UserProfile>) => void;
  onNavigate: (tab: string, extraData?: any) => void;
  onOpenAuth: (mode?: 'login' | 'signup') => void;
  trends: Trend[];
  savedItems: SavedItem[];
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentUser,
  userProfile,
  onUpdateProfile,
  onNavigate,
  onOpenAuth,
  trends,
  savedItems
}) => {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [scratchpadNote, setScratchpadNote] = useState(() => {
    return localStorage.getItem('trenmi_personal_scratchpad') || '';
  });
  const [isNoteSaved, setIsNoteSaved] = useState(false);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSaveScratchpad = () => {
    localStorage.setItem('trenmi_personal_scratchpad', scratchpadNote);
    setIsNoteSaved(true);
    setTimeout(() => setIsNoteSaved(false), 2000);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Personalized Welcome Header & Personal Account Status */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div className="space-y-2">
          {/* Animated rectangle for Dashboard Overview */}
          <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white border border-slate-200/90 shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:border-indigo-300 transition-all duration-300 group">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-600"></span>
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Dashboard Overview
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Welcome back, <span className="text-slate-800 font-semibold">{currentUser ? currentUser.name : 'Creator'}</span>. Here's your workspace status.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          {!currentUser && (
            <button
              onClick={() => onOpenAuth('signup')}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition-colors shadow-sm"
            >
              Sign In
            </button>
          )}
          <button
            onClick={() => onNavigate('ideas')}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-sm"
          >
            Create New Content
          </button>
        </div>
      </div>

      {/* Analytics / Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        
        {/* Stat Card 1 */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-shadow hover:shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">AI Credits</span>
            <div className="p-1.5 rounded-md bg-indigo-50 text-indigo-600">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tracking-tight">
              {currentUser ? currentUser.tokensUsed : '38'}
            </span>
            <span className="text-sm text-slate-500 font-medium">/ {currentUser ? currentUser.tokensLimit : '100'}</span>
          </div>
          <div className="mt-3 w-full bg-slate-100 rounded-full h-1.5">
            <div 
              className="bg-indigo-500 h-1.5 rounded-full" 
              style={{ width: `${currentUser ? (currentUser.tokensUsed / currentUser.tokensLimit) * 100 : 38}%` }}
            ></div>
          </div>
        </div>

        {/* Stat Card 2 */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-shadow hover:shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Saved Assets</span>
            <div className="p-1.5 rounded-md bg-emerald-50 text-emerald-600">
              <Bookmark className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tracking-tight">
              {savedItems.length}
            </span>
            <span className="text-sm text-emerald-500 font-medium ml-2 flex items-center">
              <TrendingUp className="w-3 h-3 mr-1" /> +2 this week
            </span>
          </div>
        </div>

        {/* Stat Card 3 */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-shadow hover:shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Active Persona</span>
            <div className="p-1.5 rounded-md bg-amber-50 text-amber-600">
              <Store className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-1">
            <span className="text-sm font-semibold text-slate-900 block truncate">
              {currentUser?.businessName || userProfile.name}
            </span>
            <span className="text-xs text-slate-500 block truncate mt-0.5">
              {currentUser?.niche || userProfile.niche}
            </span>
          </div>
        </div>
      </div>

      {/* Personal Scratchpad / Ideas Draft Pad */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between mb-8">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-500" />
              <span>Personal Notes & Draft Scratchpad</span>
            </h3>
            {isNoteSaved && (
              <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Saved to workspace
              </span>
            )}
          </div>

          <textarea
            value={scratchpadNote}
            onChange={(e) => setScratchpadNote(e.target.value)}
            placeholder="Jot down quick viral post ideas, customer quotes, video hooks, or campaign notes here..."
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 h-28 resize-none"
          />
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-[11px] text-slate-400">Notes remain saved in your browser & account session.</span>
          <button
            onClick={handleSaveScratchpad}
            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Notes</span>
          </button>
        </div>
      </div>

      {/* Core Workflow Launcher Cards */}
      <div>
        <h2 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <span>Quick Actions</span>
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Trend Discovery */}
          <div className="group bg-white border border-slate-200/80 rounded-2xl p-5 hover:border-amber-300 transition-all hover:shadow-[0_4px_20px_rgba(251,191,36,0.1)] flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4 transition-colors">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-sm text-slate-900 mb-1">
                Discover Trends
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Scan breaking trends across niches with AI Grounded Search.
              </p>
            </div>
            <button 
              onClick={() => onNavigate('trends')}
              className="mt-5 w-full py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-semibold rounded-lg transition-colors"
            >
              Start Workflow
            </button>
          </div>

          {/* Card 2: AI Idea Generator */}
          <div className="group bg-white border border-slate-200/80 rounded-2xl p-5 hover:border-indigo-300 transition-all hover:shadow-[0_4px_20px_rgba(79,70,229,0.1)] flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4 transition-colors">
                <Lightbulb className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-sm text-slate-900 mb-1">
                Generate Ideas
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Get platform-tailored content ideas for your specific niche.
              </p>
            </div>
            <button 
              onClick={() => onNavigate('ideas')}
              className="mt-5 w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-lg transition-colors"
            >
              Start Workflow
            </button>
          </div>

          {/* Card 3: AI Captions & Scripts */}
          <div className="group bg-white border border-slate-200/80 rounded-2xl p-5 hover:border-purple-300 transition-all hover:shadow-[0_4px_20px_rgba(147,51,234,0.1)] flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4 transition-colors">
                <PenTool className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-sm text-slate-900 mb-1">
                Craft Captions
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Hooks, CTAs, and full scripts tailored for viral impact.
              </p>
            </div>
            <button 
              onClick={() => onNavigate('caption')}
              className="mt-5 w-full py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-semibold rounded-lg transition-colors"
            >
              Start Workflow
            </button>
          </div>

          {/* Card 4: Content Repurposer */}
          <div className="group bg-white border border-slate-200/80 rounded-2xl p-5 hover:border-emerald-300 transition-all hover:shadow-[0_4px_20px_rgba(16,185,129,0.1)] flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 transition-colors">
                <Repeat className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-sm text-slate-900 mb-1">
                Repurpose Text
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Turn one long article into 4 ready-to-post social assets.
              </p>
            </div>
            <button 
              onClick={() => onNavigate('repurpose')}
              className="mt-5 w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-lg transition-colors"
            >
              Start Workflow
            </button>
          </div>

        </div>
      </div>

      {/* Main Bottom Section (Trends & History) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        
        {/* Left Col: Featured Trends */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <span>Top Trending Signals</span>
            </h2>
            <button 
              onClick={() => onNavigate('trends')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              View All
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trends.slice(0, 4).map((trend) => (
              <div 
                key={trend.id}
                className="bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between hover:shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-all cursor-pointer group"
                onClick={() => onNavigate('ideas', { trendTopic: trend.title })}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide bg-slate-100 text-slate-600 uppercase">
                      {trend.category}
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded">
                      <Flame className="w-3 h-3" /> {trend.viralScore}%
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 line-clamp-2 mb-2 group-hover:text-indigo-600 transition-colors">
                    {trend.title}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {trend.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Col: Recent Activity */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Recent Activity
            </h2>
            <button
              onClick={() => onNavigate('saved')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              Library
            </button>
          </div>

          {savedItems.length > 0 ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-1 shadow-[0_2px_10px_rgba(0,0,0,0.01)] divide-y divide-slate-100">
              {savedItems.slice(0, 5).map((item) => (
                <div key={item.id} className="p-3 hover:bg-slate-50 transition-colors rounded-xl flex items-center justify-between gap-3 cursor-pointer" onClick={() => onNavigate('saved')}>
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center shrink-0">
                      {item.type === 'trend' && <TrendingUp className="w-4 h-4" />}
                      {item.type === 'idea' && <Lightbulb className="w-4 h-4" />}
                      {item.type === 'caption' && <PenTool className="w-4 h-4" />}
                      {item.type === 'repurpose' && <Repeat className="w-4 h-4" />}
                    </div>
                    <div className="truncate">
                      <p className="text-xs font-semibold text-slate-900 truncate">{item.title}</p>
                      <p className="text-[10px] text-slate-500">{new Date(item.savedAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200/80 border-dashed rounded-2xl p-6 text-center text-slate-500 text-xs">
              No recent activity yet.
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

