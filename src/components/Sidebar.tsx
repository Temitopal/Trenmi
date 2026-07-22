import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  TrendingUp, 
  Lightbulb, 
  PenTool, 
  Repeat, 
  BookmarkCheck, 
  Settings, 
  UserCheck,
  Sparkles,
  Menu,
  X,
  ChevronRight
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onNavigate: (tab: string) => void;
  savedCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onNavigate, savedCount }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      description: 'Personalized workspace'
    },
    {
      id: 'trends',
      label: 'Trend Discovery',
      icon: TrendingUp,
      badge: 'LIVE AI',
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
      description: 'Discover viral topics'
    },
    {
      id: 'ideas',
      label: 'AI Idea Generator',
      icon: Lightbulb,
      description: 'Niche content ideas'
    },
    {
      id: 'caption',
      label: 'Caption & Scripts',
      icon: PenTool,
      description: 'Hooks, CTA & Local languages'
    },
    {
      id: 'repurpose',
      label: 'Content Repurposer',
      icon: Repeat,
      badge: 'MULTI',
      badgeColor: 'bg-indigo-100 text-indigo-700 border-indigo-200',
      description: '1 text to 4 social formats'
    },
    {
      id: 'saved',
      label: 'Saved & History',
      icon: BookmarkCheck,
      count: savedCount,
      description: 'Bookmarks & exports'
    },
    {
      id: 'account',
      label: 'Account & Settings',
      icon: Settings,
      description: 'Profile & preferences'
    }
  ];

  const handleMobileNavClick = (id: string) => {
    onNavigate(id);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-[260px] bg-white border-r border-slate-200/60 p-4 h-full shrink-0 shadow-[4px_0_24px_rgba(0,0,0,0.01)] z-20">
        
        {/* Brand / Logo Area */}
        <div className="flex items-center gap-2.5 px-2 py-2 mb-6 cursor-pointer" onClick={() => onNavigate('dashboard')}>
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm shadow-indigo-200">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-tight text-slate-900 block leading-none">
              Trenmi<span className="text-indigo-600">.ai</span>
            </span>
          </div>
        </div>

        <div className="px-2 mb-2 flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Workspace
          </span>
        </div>

        <nav className="space-y-0.5 flex-1 overflow-y-auto pr-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors group relative ${
                  isActive
                    ? 'bg-indigo-50/50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className={`transition-colors ${isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'}`}>
                  <Icon className="w-[18px] h-[18px]" />
                </div>
                
                <div className="text-left flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className={`truncate ${isActive ? 'font-semibold' : 'font-medium'}`}>{item.label}</span>
                    {item.badge && (
                      <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-md border ${
                        isActive ? 'bg-indigo-100 text-indigo-700 border-indigo-200' : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                    {item.count !== undefined && item.count > 0 && (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {item.count}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Promo / Quick Creation Box */}
        <div className="mt-auto pt-4 border-t border-slate-100">
          <div className="bg-slate-900 p-4 rounded-2xl text-white shadow-md space-y-2">
            <div className="flex items-center gap-1.5 text-amber-400 text-[10px] font-bold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Personal AI Suite</span>
            </div>
            <p className="text-xs text-slate-300 font-medium leading-relaxed">
              Create viral posts for your business in under 2 minutes.
            </p>
            <button 
              onClick={() => onNavigate('ideas')}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
            >
              Generate Content
            </button>
          </div>
        </div>

      </aside>

      {/* Mobile Drawer Backdrop Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 animate-in fade-in duration-200"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Drawer Panel */}
      <div className={`lg:hidden fixed inset-y-0 left-0 w-72 bg-white z-50 p-5 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleMobileNavClick('dashboard')}>
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-extrabold text-lg text-slate-900">
              Trenmi<span className="text-indigo-600">.ai</span>
            </span>
          </div>
          <button 
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-1.5 rounded-xl bg-slate-100 text-slate-600 hover:text-slate-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Navigation Menu
          </span>
        </div>

        <nav className="space-y-1 flex-1 overflow-y-auto pr-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleMobileNavClick(item.id)}
                className={`w-full flex items-center justify-between p-3 rounded-2xl text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.count !== undefined && item.count > 0 ? (
                  <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold">
                    {item.count}
                  </span>
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-300" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-slate-100">
          <button
            onClick={() => handleMobileNavClick('ideas')}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate Content Idea</span>
          </button>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 flex items-center justify-around shadow-lg">
        {navItems.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl text-[10px] font-medium transition-colors ${
                isActive ? 'text-indigo-600 font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-600' : 'text-slate-500'}`} />
              <span className="truncate max-w-[64px]">{item.label.split(' ')[0]}</span>
            </button>
          );
        })}

        {/* Mobile Menu More Drawer Toggle */}
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="flex flex-col items-center gap-1 p-2 rounded-xl text-[10px] font-medium text-slate-500 hover:text-indigo-600"
        >
          <Menu className="w-5 h-5 text-slate-600" />
          <span>More</span>
        </button>
      </nav>
    </>
  );
};

