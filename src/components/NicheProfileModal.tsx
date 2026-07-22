import React, { useState } from 'react';
import { X, Store, Sparkles, Check, Languages, Target, Sliders } from 'lucide-react';
import { UserProfile, LanguageCode, ToneOfVoice } from '../types';
import { PRESET_NICHES } from '../data/mockTrends';

interface NicheProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onSaveProfile: (updated: UserProfile) => void;
}

export const NicheProfileModal: React.FC<NicheProfileModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onSaveProfile
}) => {
  if (!isOpen) return null;

  const [form, setForm] = useState<UserProfile>({ ...userProfile });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(form);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl space-y-5 relative">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Title */}
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold mb-2">
            <Store className="w-3.5 h-3.5" />
            <span>Niche Profile & Brand Persona</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Configure Your Business Persona
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Setting your niche helps Trenmi AI tailor every trend, idea, and caption specifically for your business.
          </p>
        </div>

        {/* Presets Row */}
        <div>
          <label className="text-xs font-semibold text-slate-500 mb-2 block">
            Select Preset Profile (1-Click Fill):
          </label>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_NICHES.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setForm({
                    ...form,
                    niche: preset.niche,
                    businessType: preset.businessType,
                    targetAudience: preset.targetAudience,
                    preferredTone: preset.preferredTone,
                    preferredLanguage: preset.preferredLanguage
                  });
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                  form.niche === preset.niche
                    ? 'bg-indigo-600 text-white font-bold shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Form Fields */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">
              Brand / Business Name
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Royal Oud Fragrances"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">
              Business Niche / Industry
            </label>
            <input
              type="text"
              value={form.niche}
              onChange={(e) => setForm({ ...form, niche: e.target.value })}
              placeholder="e.g. Perfume & Fragrance SME, Urban Fashion, Restaurant..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">
              Target Audience
            </label>
            <input
              type="text"
              value={form.targetAudience}
              onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
              placeholder="e.g. Fashion lovers, Gen Z shoppers, Local diners..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1 block">
                Preferred Tone
              </label>
              <select
                value={form.preferredTone}
                onChange={(e) => setForm({ ...form, preferredTone: e.target.value as ToneOfVoice })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
              >
                <option value="Luxury">💎 Luxury</option>
                <option value="Energetic">🔥 Energetic</option>
                <option value="Humorous">😂 Humorous</option>
                <option value="Educational">🧠 Educational</option>
                <option value="Storytelling">📖 Storytelling</option>
                <option value="Professional">💼 Professional</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1 block">
                Primary Language
              </label>
              <select
                value={form.preferredLanguage}
                onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value as LanguageCode })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 font-semibold focus:outline-none focus:bg-white focus:border-amber-500"
              >
                <option value="English">🇬🇧 English</option>
                <option value="Yoruba">🇳🇬 Yoruba</option>
                <option value="Igbo">🇳🇬 Igbo</option>
                <option value="Hausa">🇳🇬 Hausa</option>
              </select>
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-100"
            >
              Save Profile
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
