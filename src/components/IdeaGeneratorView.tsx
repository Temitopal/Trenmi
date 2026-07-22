import React, { useState, useEffect } from 'react';
import { 
  Lightbulb, 
  Sparkles, 
  Store, 
  Sliders, 
  Flame, 
  ArrowRight, 
  Copy, 
  Check, 
  Bookmark, 
  BookmarkCheck, 
  Zap, 
  Layers, 
  Video, 
  Target,
  RefreshCw
} from 'lucide-react';
import { ContentIdea, SocialPlatform, ToneOfVoice, UserProfile } from '../types';
import { PRESET_NICHES } from '../data/mockTrends';

interface IdeaGeneratorViewProps {
  userProfile: UserProfile;
  prefilledTrendTopic?: string;
  onGenerateCaptionFromIdea: (idea: ContentIdea) => void;
  onSaveIdea: (idea: ContentIdea) => void;
  savedIdeaIds: string[];
}

export const IdeaGeneratorView: React.FC<IdeaGeneratorViewProps> = ({
  userProfile,
  prefilledTrendTopic = '',
  onGenerateCaptionFromIdea,
  onSaveIdea,
  savedIdeaIds
}) => {
  const [niche, setNiche] = useState<string>(userProfile.niche || 'Perfume & Fragrance Brand');
  const [businessType, setBusinessType] = useState<string>(userProfile.businessType || 'SME / Retail');
  const [targetAudience, setTargetAudience] = useState<string>(userProfile.targetAudience || 'Fashion lovers & luxury shoppers');
  const [tone, setTone] = useState<ToneOfVoice>(userProfile.preferredTone || 'Energetic');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('All Platforms');
  const [trendTopic, setTrendTopic] = useState<string>(prefilledTrendTopic);
  
  const [ideas, setIdeas] = useState<ContentIdea[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Auto-generate initial ideas on load or when profile changes
  useEffect(() => {
    handleGenerateIdeas();
  }, [userProfile.niche]);

  const handleGenerateIdeas = async () => {
    if (!niche) return;
    setIsGenerating(true);
    try {
      const res = await fetch('/api/gemini/ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          niche,
          businessType,
          targetAudience,
          tone,
          platform: selectedPlatform,
          trendTopic
        })
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.ideas)) {
        setIdeas(data.ideas);
      }
    } catch (err) {
      console.error("Failed to generate ideas:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-semibold mb-1">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>AI Strategist</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Content Ideas
            </h1>
            <p className="text-sm text-slate-500 leading-relaxed">
              Generate platform-tailored content concepts for your business niche.
            </p>
          </div>
          
          <button
            onClick={handleGenerateIdeas}
            disabled={isGenerating || !niche}
            className="shrink-0 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-2 justify-center"
          >
            {isGenerating ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{isGenerating ? 'Generating...' : 'Generate New Ideas'}</span>
          </button>
        </div>
      </div>

      {/* Inputs Panel */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        
        {/* Preset Quick Fill */}
        <div>
          <label className="text-xs font-semibold text-slate-500 mb-2 block flex items-center gap-1.5">
            <Store className="w-3.5 h-3.5 text-indigo-600" />
            <span>Preset Business Profiles (Click to fill):</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {PRESET_NICHES.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setNiche(preset.niche);
                  setBusinessType(preset.businessType);
                  setTargetAudience(preset.targetAudience);
                  setTone(preset.preferredTone);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  niche === preset.niche 
                    ? 'bg-indigo-600 text-white font-bold shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Inputs Form */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          
          {/* Niche Input */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">
              Business Niche / Product
            </label>
            <input
              type="text"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder="e.g. Perfume & Fragrance SME, Urban Fashion..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          {/* Target Audience */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">
              Target Audience
            </label>
            <input
              type="text"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              placeholder="e.g. Gen Z, Luxury Shoppers, Local Diners..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          {/* Tone Selector */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">
              Tone of Voice
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as ToneOfVoice)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
            >
              <option value="Energetic">🔥 Energetic & High Hype</option>
              <option value="Luxury">💎 Luxury & Premium</option>
              <option value="Humorous">😂 Humorous & Relatable</option>
              <option value="Educational">🧠 Educational & Value-First</option>
              <option value="Storytelling">📖 Emotional Storytelling</option>
              <option value="Professional">💼 Professional & Authoritative</option>
            </select>
          </div>

          {/* Platform Filter */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">
              Platform Focus
            </label>
            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
            >
              <option value="All Platforms">🌐 All Platforms (TikTok, IG, LinkedIn, X)</option>
              <option value="TikTok">🎵 TikTok & Reels (Short Video)</option>
              <option value="Instagram">📸 Instagram (Feed & Carousels)</option>
              <option value="LinkedIn">💼 LinkedIn (Thought Leadership)</option>
              <option value="X/Twitter">🐦 X / Twitter (Threads & Short Updates)</option>
            </select>
          </div>

          {/* Attached Trend Topic */}
          <div className="md:col-span-2">
            <label className="text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
              <span>Attach Viral Trend Context (Optional)</span>
              {trendTopic && (
                <button 
                  onClick={() => setTrendTopic('')} 
                  className="text-[10px] text-amber-600 font-bold hover:underline"
                >
                  Clear Trend
                </button>
              )}
            </label>
            <input
              type="text"
              value={trendTopic}
              onChange={(e) => setTrendTopic(e.target.value)}
              placeholder="e.g. TikTok SEO, Perfume layering hacks, Local secret menu..."
              className="w-full bg-slate-50 border border-amber-300 rounded-xl px-3.5 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-amber-500"
            />
          </div>

        </div>

        {/* Generate Button */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={handleGenerateIdeas}
            disabled={isGenerating || !niche}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Crafting Niche Ideas...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Generate 6 Viral Ideas</span>
              </>
            )}
          </button>
        </div>

      </div>

      {/* Generated Ideas Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            <span>Generated Content Ideas ({ideas.length})</span>
          </h2>

          <span className="text-xs text-slate-500">
            Niche: <strong className="text-indigo-600">{niche}</strong>
          </span>
        </div>

        {isGenerating && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="p-5 rounded-2xl bg-white border border-slate-200 animate-pulse h-48" />
            ))}
          </div>
        )}

        {!isGenerating && ideas.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {ideas.map((idea) => {
              const isSaved = savedIdeaIds.includes(idea.id);
              return (
                <div
                  key={idea.id}
                  className="bg-white hover:border-indigo-300 border border-slate-200 rounded-2xl p-5 flex flex-col justify-between transition-all shadow-xs group"
                >
                  <div>
                    {/* Platform & Reach Badges */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-purple-100 text-purple-700">
                          {idea.platform}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-700 border border-slate-200">
                          Angle: {idea.angle}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                          Reach: {idea.estimatedReach}
                        </span>

                        <button
                          onClick={() => onSaveIdea(idea)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            isSaved 
                              ? 'bg-amber-100 text-amber-700 border border-amber-300' 
                              : 'bg-slate-100 text-slate-500 hover:text-slate-800'
                          }`}
                          title={isSaved ? "Saved in library" : "Save idea"}
                        >
                          {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-base font-extrabold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors">
                      {idea.title}
                    </h3>

                    {/* Hook Script */}
                    <div className="p-3 rounded-xl bg-slate-900 text-white border border-slate-800 mb-3">
                      <span className="text-[10px] font-bold uppercase text-amber-400 block mb-0.5">
                        ⚡ Irresistible 3-Second Hook:
                      </span>
                      <p className="text-xs font-semibold text-slate-100">
                        "{idea.hook}"
                      </p>
                    </div>

                    {/* Concept */}
                    <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                      {idea.concept}
                    </p>

                    {/* Execution Steps */}
                    <div className="space-y-1 mb-4">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">
                        Execution Guide:
                      </span>
                      {idea.executionSteps.map((step, idx) => (
                        <div key={idx} className="text-[11px] text-slate-600 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 shrink-0" />
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>

                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleCopy(`${idea.title}\n\nHook: ${idea.hook}\nConcept: ${idea.concept}`, idea.id)}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-medium flex items-center gap-1 transition-colors"
                      title="Copy Idea"
                    >
                      {copiedId === idea.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      onClick={() => onGenerateCaptionFromIdea(idea)}
                      className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-100 transition-all hover:scale-105"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>Craft Caption & Script</span>
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
