import React, { useState, useEffect } from 'react';
import { 
  PenTool, 
  Sparkles, 
  Globe, 
  Copy, 
  Check, 
  Bookmark, 
  BookmarkCheck, 
  Download, 
  Zap, 
  Hash, 
  MessageSquare, 
  Layers, 
  RefreshCw,
  Share2,
  Languages
} from 'lucide-react';
import { CaptionOutput, ContentIdea, LanguageCode, SocialPlatform, ToneOfVoice, UserProfile } from '../types';

interface CaptionGeneratorViewProps {
  userProfile: UserProfile;
  initialIdea?: ContentIdea | null;
  onSaveCaption: (caption: CaptionOutput) => void;
  savedCaptionIds: string[];
}

export const CaptionGeneratorView: React.FC<CaptionGeneratorViewProps> = ({
  userProfile,
  initialIdea,
  onSaveCaption,
  savedCaptionIds
}) => {
  const [topic, setTopic] = useState<string>(initialIdea ? initialIdea.title : 'Long-lasting Perfume Oil Layering Combo');
  const [niche, setNiche] = useState<string>(userProfile.niche || 'Perfume & Fragrance SME');
  const [platform, setPlatform] = useState<SocialPlatform>(initialIdea ? initialIdea.platform : 'Instagram');
  const [tone, setTone] = useState<ToneOfVoice>(userProfile.preferredTone || 'Luxury');
  const [language, setLanguage] = useState<LanguageCode>(userProfile.preferredLanguage || 'English');
  const [extraContext, setExtraContext] = useState<string>('Mention 20% discount code VIRAL20 in bio link.');

  const [captionOutput, setCaptionOutput] = useState<CaptionOutput | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [copiedType, setCopiedType] = useState<string | null>(null);

  // Auto-fill when initialIdea updates
  useEffect(() => {
    if (initialIdea) {
      setTopic(initialIdea.title);
      setPlatform(initialIdea.platform);
    }
  }, [initialIdea]);

  const handleGenerateCaption = async () => {
    if (!topic) return;
    setIsGenerating(true);
    try {
      const res = await fetch('/api/gemini/caption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ideaTitle: topic,
          niche,
          platform,
          tone,
          language,
          extraContext
        })
      });
      const data = await res.json();
      if (data.success && data.caption) {
        setCaptionOutput(data.caption);
      }
    } catch (err) {
      console.error("Failed to generate caption:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyText = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const handleExportText = () => {
    if (!captionOutput) return;
    const content = `====================================
TRENMI AI CAPTION & SCRIPT PACKAGE
====================================
Platform: ${captionOutput.platform}
Tone: ${captionOutput.tone}
Language: ${captionOutput.language}
Created: ${captionOutput.createdAt}

⚡ 3-SECOND HOOK:
${captionOutput.hook}

📝 CAPTION / SCRIPT BODY:
${captionOutput.body}

${captionOutput.translatedBody ? `🗣️ NATIVE LOCAL TRANSLATION (${captionOutput.language}):\n${captionOutput.translatedBody}\n` : ''}
🎯 CALL TO ACTION:
${captionOutput.callToAction}

🏷️ HASHTAGS:
${captionOutput.hashtags.join(' ')}
`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Trenmi_Caption_${captionOutput.platform}_${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-purple-50 text-purple-700 text-xs font-semibold mb-1">
              <PenTool className="w-3.5 h-3.5 text-purple-600" />
              <span>Caption Engine</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Craft Viral Captions
            </h1>
            <p className="text-sm text-slate-500 leading-relaxed">
              Transform ideas into ready-to-publish posts with localized scripts (Yoruba, Igbo, Hausa).
            </p>
          </div>

          {/* Action Button */}
          <button
            onClick={handleGenerateCaption}
            disabled={isGenerating || !topic}
            className="shrink-0 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-2 justify-center"
          >
            {isGenerating ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{isGenerating ? 'Generating...' : 'Generate Caption'}</span>
          </button>
        </div>
      </div>

      {/* Input Form */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          
          {/* Topic / Idea Title */}
          <div className="md:col-span-2">
            <label className="text-xs font-semibold text-slate-700 mb-1 block">
              Content Concept / Post Topic
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. 3 scent pairing combos that turn heads..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          {/* Business Niche */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">
              Niche Profile
            </label>
            <input
              type="text"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder="e.g. Perfume & Fragrance SME"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

          {/* Target Platform */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">
              Target Platform
            </label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value as SocialPlatform)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
            >
              <option value="Instagram">📸 Instagram (Feed & Reel Caption)</option>
              <option value="TikTok">🎵 TikTok (Video Voiceover & Overlay)</option>
              <option value="LinkedIn">💼 LinkedIn (Thought Leadership Post)</option>
              <option value="X/Twitter">🐦 X / Twitter (Short Post / Tweet)</option>
              <option value="YouTube Shorts">🎥 YouTube Shorts Script</option>
            </select>
          </div>

          {/* Tone of Voice */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">
              Tone of Voice
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as ToneOfVoice)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
            >
              <option value="Luxury">💎 Luxury & Sophisticated</option>
              <option value="Energetic">🔥 Energetic & Hype</option>
              <option value="Humorous">😂 Humorous & Relatable</option>
              <option value="Educational">🧠 Educational & Value-First</option>
              <option value="Storytelling">📖 Emotional Storytelling</option>
              <option value="Professional">💼 Professional</option>
            </select>
          </div>

          {/* Language Selection (English, Yoruba, Igbo, Hausa) */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5 text-amber-500" />
              <span>Language & Local Translation</span>
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="w-full bg-slate-50 border border-amber-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-amber-500 font-semibold"
            >
              <option value="English">🇬🇧 English</option>
              <option value="Yoruba">🇳🇬 Yoruba (Èdè Yorùbá)</option>
              <option value="Igbo">🇳🇬 Igbo (Asụsụ Igbo)</option>
              <option value="Hausa">🇳🇬 Hausa (Harshen Hausa)</option>
            </select>
          </div>

          {/* Extra Context / Promo */}
          <div className="md:col-span-3">
            <label className="text-xs font-semibold text-slate-700 mb-1 block">
              Special Instructions / Promo Code / Offer Details
            </label>
            <input
              type="text"
              value={extraContext}
              onChange={(e) => setExtraContext(e.target.value)}
              placeholder="e.g. Free delivery on orders above ₦25,000 using code FREESHIP..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
            />
          </div>

        </div>

        {/* Generate Button */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={handleGenerateCaption}
            disabled={isGenerating || !topic}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Writing Complete Post Package...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Generate Complete Post Package</span>
              </>
            )}
          </button>
        </div>

      </div>

      {/* Generated Caption Result Display */}
      {captionOutput && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-5 shadow-sm relative overflow-hidden">
          
          {/* Header Metadata & Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-purple-100 text-purple-700">
                  {captionOutput.platform}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-700 border border-slate-200">
                  Tone: {captionOutput.tone}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-amber-800">
                  Lang: {captionOutput.language}
                </span>
              </div>
              <h2 className="text-base font-extrabold text-slate-900 mt-1.5">
                {captionOutput.topic}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onSaveCaption(captionOutput)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  savedCaptionIds.includes(captionOutput.id)
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {savedCaptionIds.includes(captionOutput.id) ? (
                  <>
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>Save to Library</span>
                  </>
                )}
              </button>

              <button
                onClick={handleExportText}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                title="Export text file"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export TXT</span>
              </button>

              <button
                onClick={() => handleCopyText(
                  `${captionOutput.hook}\n\n${captionOutput.body}\n\n${captionOutput.callToAction}\n\n${captionOutput.hashtags.join(' ')}`,
                  'all'
                )}
                className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-100 transition-colors"
              >
                {copiedType === 'all' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Copied Package!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy All</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 1. Hook Section */}
          <div className="p-4 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase text-amber-400 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" />
                <span>⚡ Attention Hook (First 3 Seconds)</span>
              </span>
              <button
                onClick={() => handleCopyText(captionOutput.hook, 'hook')}
                className="text-[10px] text-slate-300 hover:text-white flex items-center gap-1"
              >
                {copiedType === 'hook' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>Copy Hook</span>
              </button>
            </div>
            <p className="text-sm font-bold text-white leading-snug">
              "{captionOutput.hook}"
            </p>
          </div>

          {/* 2. Main Caption Body */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase text-slate-500 flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                <span>📝 Full Post Caption / Script Body</span>
              </span>
              <button
                onClick={() => handleCopyText(captionOutput.body, 'body')}
                className="text-[10px] text-slate-500 hover:text-slate-800 flex items-center gap-1 font-semibold"
              >
                {copiedType === 'body' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>Copy Body</span>
              </button>
            </div>
            <p className="text-xs text-slate-800 whitespace-pre-wrap leading-relaxed font-normal">
              {captionOutput.body}
            </p>
          </div>

          {/* 3. Local Language Translation Box (Yoruba / Igbo / Hausa) */}
          {captionOutput.translatedBody && (
            <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase text-amber-800 flex items-center gap-1.5">
                  <Languages className="w-3.5 h-3.5" />
                  <span>🗣️ Native Local Language Version ({captionOutput.language})</span>
                </span>
                <button
                  onClick={() => handleCopyText(captionOutput.translatedBody!, 'trans')}
                  className="text-[10px] text-amber-800 hover:underline flex items-center gap-1 font-bold"
                >
                  {copiedType === 'trans' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>Copy Translation</span>
                </button>
              </div>
              <p className="text-xs font-semibold text-slate-900 whitespace-pre-wrap leading-relaxed italic">
                {captionOutput.translatedBody}
              </p>
            </div>
          )}

          {/* 4. Call-To-Action (CTA) */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-extrabold uppercase text-emerald-700 block mb-0.5">
                🎯 Call-To-Action (CTA)
              </span>
              <p className="text-xs font-bold text-slate-800">
                {captionOutput.callToAction}
              </p>
            </div>
            <button
              onClick={() => handleCopyText(captionOutput.callToAction, 'cta')}
              className="p-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700"
            >
              {copiedType === 'cta' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* 5. Hashtags */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase text-slate-500 flex items-center gap-1">
                <Hash className="w-3.5 h-3.5 text-indigo-600" />
                <span>🏷️ Targeted Hashtags ({captionOutput.hashtags.length})</span>
              </span>
              <button
                onClick={() => handleCopyText(captionOutput.hashtags.join(' '), 'hash')}
                className="text-[10px] text-slate-500 hover:text-slate-800 font-semibold flex items-center gap-1"
              >
                {copiedType === 'hash' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>Copy Hashtags</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {captionOutput.hashtags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-indigo-700 border border-slate-200 cursor-pointer"
                  onClick={() => handleCopyText(tag, `tag-${idx}`)}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
