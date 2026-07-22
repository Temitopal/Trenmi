import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Flame, 
  User, 
  ChevronDown, 
  LogOut, 
  Settings, 
  KeyRound, 
  Store, 
  Check, 
  Zap, 
  Lock,
  UserPlus,
  LogIn
} from 'lucide-react';
import { UserAccount, UserProfile } from '../types';

interface HeaderProps {
  currentUser: UserAccount | null;
  userProfile: UserProfile;
  onOpenProfile: () => void;
  onOpenAuth: (mode?: 'login' | 'signup') => void;
  onNavigate: (tab: string) => void;
  activeTab: string;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  userProfile,
  onOpenProfile,
  onOpenAuth,
  onNavigate,
  activeTab,
  onLogout
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getPageTitle = () => {
    switch(activeTab) {
      case 'dashboard': return 'Dashboard Overview';
      case 'trends': return 'Trend Discovery';
      case 'ideas': return 'Content Ideas';
      case 'caption': return 'Caption Generation';
      case 'repurpose': return 'Multi-format Repurposer';
      case 'saved': return 'Saved Library';
      case 'account': return 'Account Settings';
      case 'auth': return 'Authentication';
      default: return 'Workspace';
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-slate-50/80 backdrop-blur-xl border-b border-slate-200/50 px-4 sm:px-6 lg:px-8 flex items-center justify-between text-slate-900 transition-all">
      <div className="flex items-center gap-4 flex-1">
        
        {/* Page Title / Breadcrumbs */}
        <div className="flex items-center gap-2">
          {activeTab !== 'dashboard' && (
            <span className="font-semibold text-xs sm:text-sm tracking-tight text-slate-900">
              {getPageTitle()}
            </span>
          )}
          <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-md">
            PRO
          </span>
        </div>
      </div>

      {/* Right User Auth Controls & Account Profile Menu */}
      <div className="flex items-center gap-3">
          
          {/* Niche Badge Button */}
          <button
            onClick={onOpenProfile}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs text-slate-800 transition-all hover:border-indigo-300"
            title="Click to edit business niche persona"
          >
            <Store className="w-3.5 h-3.5 text-indigo-600" />
            <div className="text-left max-w-[110px] truncate">
              <span className="block text-[9px] text-slate-400 font-medium">Niche Profile</span>
              <span className="font-semibold text-indigo-600 truncate block text-[11px]">
                {currentUser?.niche || userProfile.niche || 'General'}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {/* User Account / Auth Dropdown */}
          {currentUser ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2.5 p-1.5 sm:px-3 sm:py-1.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-all hover:border-indigo-300 text-slate-800"
              >
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-extrabold flex items-center justify-center text-xs shadow-xs overflow-hidden shrink-0">
                  {currentUser.avatarUrl ? (
                    <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-full h-full object-cover" />
                  ) : (
                    currentUser.name.charAt(0)
                  )}
                </div>
                
                <div className="text-left hidden md:block max-w-[130px]">
                  <span className="font-bold text-xs text-slate-900 block truncate leading-tight">
                    {currentUser.name}
                  </span>
                  <span className="text-[10px] text-indigo-600 font-medium block truncate">
                    {currentUser.plan}
                  </span>
                </div>

                <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
              </button>

              {/* Account Dropdown Menu */}
              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in duration-150 space-y-1">
                  <div className="px-3 py-2 border-b border-slate-100 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white font-extrabold flex items-center justify-center text-xs shadow-xs overflow-hidden shrink-0">
                      {currentUser.avatarUrl ? (
                        <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-full h-full object-cover" />
                      ) : (
                        currentUser.name.charAt(0)
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-bold text-slate-900 block truncate">{currentUser.name}</span>
                      <span className="text-[11px] text-slate-500 block truncate">{currentUser.email}</span>
                    </div>
                  </div>
                  <div className="px-3 py-1.5 bg-indigo-50 border border-indigo-200 rounded-lg text-indigo-800 font-semibold text-[10px] flex items-center justify-between">
                    <span>Credits: {currentUser.tokensUsed}/{currentUser.tokensLimit}</span>
                    <span className="text-emerald-600 font-bold">Active</span>
                  </div>

                  <button
                    onClick={() => {
                      onNavigate('account');
                      setIsDropdownOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-indigo-600 transition-colors"
                  >
                    <Settings className="w-4 h-4 text-slate-500" />
                    <span>Account Settings & Plan</span>
                  </button>

                  <button
                    onClick={() => {
                      onOpenProfile();
                      setIsDropdownOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-indigo-600 transition-colors"
                  >
                    <Store className="w-4 h-4 text-slate-500" />
                    <span>Brand Persona Kit</span>
                  </button>

                  <div className="border-t border-slate-100 pt-1">
                    <button
                      onClick={() => {
                        onLogout();
                        setIsDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuth('login')}
                className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5 text-indigo-600" />
                <span>Log In</span>
              </button>

              <button
                onClick={() => onOpenAuth('signup')}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-100 transition-all flex items-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Sign Up Free</span>
              </button>
            </div>
          )}

        </div>
    </header>
  );
};

