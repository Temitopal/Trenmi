import React, { useState } from 'react';
import { 
  User, 
  Mail, 
  Building2, 
  Store, 
  Sparkles, 
  CreditCard, 
  Check, 
  LogOut, 
  Zap, 
  RefreshCw, 
  Globe, 
  Sliders
} from 'lucide-react';
import { UserAccount, ToneOfVoice, LanguageCode } from '../types';
import { ProfileAvatarUpload } from './ProfileAvatarUpload';

interface AccountSettingsViewProps {
  currentUser: UserAccount;
  onUpdateAccount: (updated: Partial<UserAccount>) => void;
  onLogout: () => void;
}

export const AccountSettingsView: React.FC<AccountSettingsViewProps> = ({
  currentUser,
  onUpdateAccount,
  onLogout
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'profile' | 'plan' | 'ai'>('profile');

  // Form local state
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [businessName, setBusinessName] = useState(currentUser.businessName || '');
  const [niche, setNiche] = useState(currentUser.niche || 'Perfume & Fragrance SME');
  const [businessType, setBusinessType] = useState(currentUser.businessType || 'Retail & E-commerce SME');
  const [targetAudience, setTargetAudience] = useState(currentUser.targetAudience || 'Fashion-conscious shoppers');
  const [preferredTone, setPreferredTone] = useState<ToneOfVoice>(currentUser.preferredTone || 'Luxury');
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageCode>(currentUser.preferredLanguage || 'English');

  // Feedback banner
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [testingApi, setTestingApi] = useState(false);
  const [apiStatus, setApiStatus] = useState<string | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateAccount({
      name,
      email,
      businessName,
      niche,
      businessType,
      targetAudience,
      preferredTone,
      preferredLanguage
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleTestApi = async () => {
    setTestingApi(true);
    setApiStatus(null);
    try {
      const res = await fetch('/api/health');
      const data = await res.json();
      if (data.status === 'ok') {
        setApiStatus('API Server and Gemini Engine connected successfully!');
      } else {
        setApiStatus('API endpoint responded with unknown status.');
      }
    } catch (err) {
      setApiStatus('Failed to connect to API server.');
    } finally {
      setTestingApi(false);
    }
  };

  const tokenPercentage = Math.min(100, Math.round((currentUser.tokensUsed / currentUser.tokensLimit) * 100));

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-indigo-600 text-white font-extrabold flex items-center justify-center text-2xl shadow-md shadow-indigo-200 shrink-0 overflow-hidden border-2 border-indigo-100">
            {currentUser.avatarUrl ? (
              <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-full h-full object-cover" />
            ) : (
              currentUser.name.charAt(0)
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">{currentUser.name}</h1>
              <span className="px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide uppercase bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-full">
                {currentUser.plan}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">{currentUser.email} • {currentUser.businessName || 'Creator Brand'}</p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="px-4 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition-all flex items-center gap-2 shrink-0"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('profile')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'profile'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Brand Profile & Niche</span>
        </button>

        <button
          onClick={() => setActiveSubTab('plan')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'plan'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Plan & AI Usage</span>
        </button>

        <button
          onClick={() => setActiveSubTab('ai')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'ai'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>AI Engine Status</span>
        </button>
      </div>

      {/* Notification Banner */}
      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>Account profile and AI preferences updated successfully!</span>
        </div>
      )}

      {/* SUBTAB 1: PROFILE */}
      {activeSubTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Brand Persona & Preferences</h2>
            <p className="text-xs text-slate-500 mt-1">
              Trenmi AI uses these settings to automatically personalize every trend analysis, post caption, and video script generated.
            </p>
          </div>

          {/* Profile Picture Management Component */}
          <ProfileAvatarUpload
            currentUser={currentUser}
            onAvatarUpdated={(newAvatarUrl) => onUpdateAccount({ avatarUrl: newAvatarUrl })}
            size="lg"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Account Holder Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Business Name</label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Royal Oud Fragrances"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Business Niche</label>
              <div className="relative">
                <Store className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={niche}
                  onChange={(e) => setNiche(e.target.value)}
                  placeholder="e.g. Perfume & Fragrance SME"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Business / Brand Category</label>
              <input
                type="text"
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                placeholder="e.g. Retail & E-commerce SME"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Target Audience Profile</label>
              <input
                type="text"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                placeholder="e.g. Fashion lovers, Gen Z shoppers"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Preferred Brand Tone of Voice</label>
              <div className="relative">
                <Sliders className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <select
                  value={preferredTone}
                  onChange={(e) => setPreferredTone(e.target.value as ToneOfVoice)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
                >
                  <option value="Luxury">Luxury & Premium</option>
                  <option value="Energetic">Energetic & Hype</option>
                  <option value="Humorous">Humorous & Relatable</option>
                  <option value="Professional">Professional & Authoritative</option>
                  <option value="Educational">Educational & Insightful</option>
                  <option value="Storytelling">Storytelling & Emotional</option>
                  <option value="Casual">Casual & Friendly</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Default Output Language</label>
              <div className="relative">
                <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value as LanguageCode)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
                >
                  <option value="English">English</option>
                  <option value="Yoruba">Yoruba (🇳🇬)</option>
                  <option value="Igbo">Igbo (🇳🇬)</option>
                  <option value="Hausa">Hausa (🇳🇬)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-100 transition-all flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>Save Brand Profile</span>
            </button>
          </div>
        </form>
      )}

      {/* SUBTAB 2: PLAN & USAGE */}
      {activeSubTab === 'plan' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-full">
                  Current Active Plan
                </span>
                <h2 className="text-2xl font-black text-slate-900 mt-2">{currentUser.plan}</h2>
                <p className="text-xs text-slate-500 mt-1">
                  100 AI Generation Credits auto-renewed monthly for your brand.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-right">
                <span className="text-xs font-medium text-slate-500 block">Monthly Price</span>
                <span className="text-xl font-extrabold text-slate-900">$0 / Free Preview</span>
              </div>
            </div>

            {/* Credit Progress */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-500" />
                  <span>Monthly AI Credit Usage</span>
                </span>
                <span className="font-extrabold text-indigo-600">
                  {currentUser.tokensUsed} / {currentUser.tokensLimit} Credits ({tokenPercentage}%)
                </span>
              </div>

              <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-indigo-500 to-indigo-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${tokenPercentage}%` }}
                />
              </div>

              <p className="text-[11px] text-slate-500 italic">
                Credits reset on the 1st of every month. Each idea, caption, or repurpose task uses 1 credit.
              </p>
            </div>
          </div>

          {/* Pricing Tier Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 relative">
              <div className="text-xs font-bold text-slate-400 uppercase">Starter Free</div>
              <div className="text-2xl font-black text-slate-900">$0 <span className="text-xs text-slate-400 font-normal">/mo</span></div>
              <ul className="text-xs text-slate-600 space-y-2">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500" /> 30 Credits / Month</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500" /> Trend Radar</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500" /> Caption Generator</li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white border-2 border-indigo-500 rounded-3xl p-6 space-y-4 relative shadow-lg">
              <span className="absolute -top-3 right-6 px-3 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-[10px] uppercase">
                Most Popular
              </span>
              <div className="text-xs font-bold text-indigo-300 uppercase">Pro Creator</div>
              <div className="text-2xl font-black text-white">$19 <span className="text-xs text-indigo-200 font-normal">/mo</span></div>
              <ul className="text-xs text-indigo-100 space-y-2">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-400" /> 250 Credits / Month</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-400" /> Grounded Google Search Trends</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-400" /> 4-Platform Content Repurposer</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-amber-400" /> Local Language Translation</li>
              </ul>
              <button className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all">
                Active Tier
              </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 relative">
              <div className="text-xs font-bold text-slate-400 uppercase">Agency Unlimited</div>
              <div className="text-2xl font-black text-slate-900">$49 <span className="text-xs text-slate-400 font-normal">/mo</span></div>
              <ul className="text-xs text-slate-600 space-y-2">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500" /> Unlimited AI Generations</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500" /> Multi-Brand Persona Kits</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500" /> Team Workspace Accounts</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: AI STATUS */}
      {activeSubTab === 'ai' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-slate-900">AI Model Engine Diagnostics</h2>
            <p className="text-xs text-slate-500 mt-1">
              Trenmi AI runs on Google Gemini 3.6 Flash with real-time web search grounding enabled on backend endpoints.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700">Active AI Model</span>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-extrabold text-[10px]">
                gemini-3.6-flash
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700">Google Grounded Search Tool</span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px]">
                Active / Enabled
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700">Server Status</span>
              <span className="text-emerald-600 font-extrabold">Online (Port 3000)</span>
            </div>

            {apiStatus && (
              <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-medium flex items-center gap-2">
                <Check className="w-4 h-4 text-indigo-600" />
                <span>{apiStatus}</span>
              </div>
            )}

            <button
              onClick={handleTestApi}
              disabled={testingApi}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${testingApi ? 'animate-spin' : ''}`} />
              <span>{testingApi ? 'Testing Connection...' : 'Test Backend Health'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
