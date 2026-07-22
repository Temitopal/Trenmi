import React, { useState } from 'react';
import { 
  Repeat, 
  Sparkles, 
  Copy, 
  Check, 
  Bookmark, 
  BookmarkCheck, 
  Download, 
  Video, 
  FileText, 
  Linkedin, 
  Twitter, 
  Instagram, 
  RefreshCw,
  Languages,
  ArrowRight,
  Zap
} from 'lucide-react';
import { LanguageCode, RepurposedOutput, UserProfile } from '../types';

interface RepurposerViewProps {
  userProfile: UserProfile;
  onSaveRepurposed: (repurposed: RepurposedOutput) => void;
  savedRepurposedIds: string[];
}

const SAMPLE_TEXTS = [
  {
    title: '🌹 Perfume Layering Guide',
    text: `Layering perfume oils with eau de parfum is the ultimate insider secret to scent longevity. Most people apply fragrance to dry skin, which causes alcohol to evaporate within 2 hours. By applying a rich moisturizing jojoba-based fragrance oil to pulse points before spraying your signature perfume, the oil molecules trap the fragrance notes, extending wear time to 12+ hours. For a warm mysterious night scent, combine a rich Vanilla Oud oil base with a crisp Bergamot EDP top note.`
  },
  {
    title: '🍲 Local Restaurant Growth Case Study',
    text: `How our local gourmet soup kitchen doubled daily lunch orders in 30 days without spending on paid ads. We started documenting our early morning market runs at 5:00 AM on TikTok. Viewers loved seeing fresh local vegetables, fish, and beef selected in real-time. We introduced a "Chef's Secret Lunch Box" available only to people who mentioned the TikTok video password. Within 4 weeks, foot traffic increased by 140%, and our secret lunch boxes sold out by 1:30 PM every day.`
  },
  {
    title: '🚀 SME AI Operations Workflow',
    text: `Small business owners waste 15+ hours every week manually writing captions, editing graphics, and trying to figure out what to post. By adopting a batching system powered by AI content tools, you can discover viral trends on Monday morning, generate 20 post concepts in 10 minutes, and repurpose 1 long-form video transcript into Instagram posts, LinkedIn articles, and X threads for the entire week.`
  }
];

export const RepurposerView: React.FC<RepurposerViewProps> = ({
  userProfile,
  onSaveRepurposed,
  savedRepurposedIds
}) => {
  const [inputText, setInputText] = useState<string>(SAMPLE_TEXTS[0].text);
  const [language, setLanguage] = useState<LanguageCode>(userProfile.preferredLanguage || 'English');
  const [tone, setTone] = useState<string>('Professional');
  const [targetPlatform, setTargetPlatform] = useState<string>('Instagram');
  const [targetFormat, setTargetFormat] = useState<string>('Feed Post');

  const [output, setOutput] = useState<RepurposedOutput | null>(null);
  const [isRepurposing, setIsRepurposing] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const PLATFORM_FORMATS: Record<string, string[]> = {
    'Multi-Format': ['All'],
    'Instagram': ['Feed Post', 'Carousel', 'Reel', 'Story', 'Caption Only'],
    'TikTok': ['Short Video Script', 'Caption', 'Hook Ideas', 'Hashtags'],
    'YouTube': ['Shorts', 'Long-form Video', 'Community Post', 'Video Description', 'Video Script', 'Thumbnail Title'],
    'X (Twitter)': ['Single Tweet', 'Tweet Thread', 'Quote Post'],
    'Facebook': ['Feed Post', 'Story', 'Reel', 'Group Post'],
    'LinkedIn': ['Text Post', 'Article', 'Document/Carousel', 'Poll Idea'],
    'Threads': ['Single Post', 'Thread'],
    'Pinterest': ['Pin Idea', 'Board Idea', 'Pin Description'],
    'Snapchat': ['Snap Idea', 'Spotlight Script', 'Story Idea'],
    'Reddit': ['Text Post', 'AMA Structure', 'Discussion Prompt'],
    'Blog/Website': ['Article', 'Listicles', 'Newsletter']
  };

  const handlePlatformChange = (platform: string) => {
    setTargetPlatform(platform);
    setTargetFormat(PLATFORM_FORMATS[platform][0]);
  };

  const handleRepurpose = async () => {
    if (!inputText.trim()) return;
    setIsRepurposing(true);
    try {
      const res = await fetch('/api/gemini/repurpose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: inputText,
          targetPlatform,
          targetFormat,
          language,
          tone
        })
      });
      const data = await res.json();
      if (data.success && data.repurposed) {
        setOutput(data.repurposed);
      }
    } catch (err) {
      console.error("Failed to repurpose content:", err);
    } finally {
      setIsRepurposing(false);
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleExportTxt = () => {
    if (!output) return;
    
    let contentStr = '';
    
    if (output.generatedContent) {
      if (Array.isArray(output.generatedContent)) {
        contentStr = output.generatedContent.join('\n\n');
      } else if (typeof output.generatedContent === 'object') {
        contentStr = JSON.stringify(output.generatedContent, null, 2);
      } else {
        contentStr = output.generatedContent;
      }
    } else {
      contentStr = `1. INSTAGRAM CAPTION\n${output.instagramCaption}\n\n2. LINKEDIN POST\n${output.linkedInPost}\n\n3. X THREAD\n${output.xThread?.join('\n')}\n\n4. TIKTOK SCRIPT\n${output.tikTokScript?.audioScript}`;
    }

    const txt = `====================================
TRENMI AI REPURPOSED CONTENT
====================================
Platform: ${output.targetPlatform || 'Multi-Format'}
Format: ${output.targetFormat || 'All'}
Language: ${output.language}
Date: ${output.createdAt}

------------------------------------
CONTENT
------------------------------------
${contentStr}
====================================`;

    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Trenmi_Repurposed_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-xs font-semibold mb-1">
              <Repeat className="w-3.5 h-3.5 text-emerald-600" />
              <span>Multi-Format Repurposing</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Repurpose Content
            </h1>
            <p className="text-sm text-slate-500 leading-relaxed">
              Convert any article or transcript into 4 ready-to-post social media assets instantly.
            </p>
          </div>

          <button
            onClick={handleRepurpose}
            disabled={isRepurposing || !inputText.trim()}
            className="shrink-0 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-2 justify-center"
          >
            {isRepurposing ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{isRepurposing ? 'Repurposing...' : 'Repurpose Text'}</span>
          </button>
        </div>
      </div>

      {/* Input Section */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        
        {/* Sample Presets */}
        <div>
          <label className="text-xs font-semibold text-slate-500 mb-2 block">
            Load Sample Text (Click to test):
          </label>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_TEXTS.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setInputText(sample.text)}
                className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors"
              >
                {sample.title}
              </button>
            ))}
          </div>
        </div>

        {/* Text Area */}
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
            Paste Article, Transcript, Blog, or Notes:
          </label>
          <textarea
            rows={6}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste your long-form text here..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 leading-relaxed font-sans"
          />
        </div>

        {/* Options & Action */}
        <div className="flex flex-col gap-4 pt-1">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
            
            {/* Platform */}
            <div>
              <span className="text-[10px] font-semibold text-slate-500 block mb-1">Target Platform:</span>
              <select
                value={targetPlatform}
                onChange={(e) => handlePlatformChange(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 font-semibold focus:outline-none"
              >
                {Object.keys(PLATFORM_FORMATS).map(platform => (
                  <option key={platform} value={platform}>{platform}</option>
                ))}
              </select>
            </div>

            {/* Format */}
            <div>
              <span className="text-[10px] font-semibold text-slate-500 block mb-1">Content Format:</span>
              <select
                value={targetFormat}
                onChange={(e) => setTargetFormat(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 font-semibold focus:outline-none"
              >
                {PLATFORM_FORMATS[targetPlatform].map(format => (
                  <option key={format} value={format}>{format}</option>
                ))}
              </select>
            </div>

            {/* Language */}
            <div>
              <span className="text-[10px] font-semibold text-slate-500 block mb-1">Language:</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 font-semibold focus:outline-none"
              >
                <option value="English">🇬🇧 English</option>
                <option value="Yoruba">🇳🇬 Yoruba</option>
                <option value="Igbo">🇳🇬 Igbo</option>
                <option value="Hausa">🇳🇬 Hausa</option>
              </select>
            </div>

            {/* Tone */}
            <div>
              <span className="text-[10px] font-semibold text-slate-500 block mb-1">Tone:</span>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
              >
                <option value="Professional">💼 Professional & High Value</option>
                <option value="Energetic">🔥 Energetic & Hype</option>
                <option value="Humorous">😂 Humorous & Relatable</option>
                <option value="Luxury">💎 Luxury & Premium</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleRepurpose}
              disabled={isRepurposing || !inputText.trim()}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {isRepurposing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Repurposing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Repurpose Content</span>
                </>
              )}
            </button>
          </div>

        </div>

      </div>

      {/* Output Grid */}
      {output && (
        <div className="space-y-6">
          
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-800 border border-emerald-200">
                {output.generatedContent ? 'Content Ready' : '4 Formats Ready'}
              </span>
              <span className="text-xs text-slate-600 font-medium">
                Language: <strong className="text-indigo-600">{output.language}</strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onSaveRepurposed(output)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  savedRepurposedIds.includes(output.id)
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {savedRepurposedIds.includes(output.id) ? (
                  <>
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>Save All</span>
                  </>
                )}
              </button>

              <button
                onClick={handleExportTxt}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export TXT</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            
            {/* Conditional Rendering based on whether we have generatedContent (new specific format) or not (old multi-format) */}
            {output.generatedContent ? (
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between space-y-3 shadow-xs">
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 mb-4">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-indigo-600" />
                      <span className="text-xs font-extrabold text-slate-900">{output.targetPlatform} - {output.targetFormat}</span>
                    </div>
                    <button
                      onClick={() => {
                        const contentToCopy = Array.isArray(output.generatedContent) 
                          ? output.generatedContent.join('\n\n') 
                          : typeof output.generatedContent === 'object' 
                            ? JSON.stringify(output.generatedContent, null, 2) 
                            : output.generatedContent;
                        handleCopy(contentToCopy, 'generic');
                      }}
                      className="text-[10px] text-slate-500 hover:text-slate-800 flex items-center gap-1 font-semibold"
                    >
                      {copiedKey === 'generic' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>Copy Content</span>
                    </button>
                  </div>
                  
                  {Array.isArray(output.generatedContent) ? (
                    <div className="space-y-3">
                      {output.generatedContent.map((item, idx) => (
                        <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                          {item}
                        </div>
                      ))}
                    </div>
                  ) : typeof output.generatedContent === 'object' ? (
                    <div className="space-y-3 text-sm">
                      {Object.entries(output.generatedContent).map(([key, value]) => (
                        <div key={key} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-[10px] font-bold uppercase text-indigo-700 block mb-1">
                            {key.replace(/([A-Z])/g, ' $1').trim()}:
                          </span>
                          <p className="text-slate-800 leading-relaxed whitespace-pre-wrap">{String(value)}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                      {output.generatedContent}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <>
                {/* 1. Instagram Post */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between space-y-3 shadow-xs">
                  <div>
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 mb-2">
                      <div className="flex items-center gap-2">
                        <Instagram className="w-4 h-4 text-pink-600" />
                        <span className="text-xs font-extrabold text-slate-900">Instagram Caption</span>
                      </div>
                      <button
                        onClick={() => handleCopy(output.instagramCaption || '', 'ig')}
                        className="text-[10px] text-slate-500 hover:text-slate-800 flex items-center gap-1 font-semibold"
                      >
                        {copiedKey === 'ig' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        <span>Copy IG</span>
                      </button>
                    </div>
                    <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                      {output.instagramCaption}
                    </p>
                  </div>
                </div>

                {/* 2. LinkedIn Post */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between space-y-3 shadow-xs">
                  <div>
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 mb-2">
                      <div className="flex items-center gap-2">
                        <Linkedin className="w-4 h-4 text-sky-600" />
                        <span className="text-xs font-extrabold text-slate-900">LinkedIn Article / Post</span>
                      </div>
                      <button
                        onClick={() => handleCopy(output.linkedInPost || '', 'li')}
                        className="text-[10px] text-slate-500 hover:text-slate-800 flex items-center gap-1 font-semibold"
                      >
                        {copiedKey === 'li' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        <span>Copy LinkedIn</span>
                      </button>
                    </div>
                    <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                      {output.linkedInPost}
                    </p>
                  </div>
                </div>

                {/* 3. X (Twitter) Thread */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between space-y-3 shadow-xs">
                  <div>
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 mb-2">
                      <div className="flex items-center gap-2">
                        <Twitter className="w-4 h-4 text-slate-700" />
                        <span className="text-xs font-extrabold text-slate-900">X (Twitter) Thread ({(output.xThread || []).length} Tweets)</span>
                      </div>
                      <button
                        onClick={() => handleCopy((output.xThread || []).join('\n\n'), 'x')}
                        className="text-[10px] text-slate-500 hover:text-slate-800 flex items-center gap-1 font-semibold"
                      >
                        {copiedKey === 'x' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        <span>Copy Thread</span>
                      </button>
                    </div>
                    
                    <div className="space-y-2.5">
                      {(output.xThread || []).map((tweet, idx) => (
                        <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800">
                          {tweet}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 4. TikTok / Reels Video Script */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between space-y-3 shadow-xs">
                  <div>
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 mb-2">
                      <div className="flex items-center gap-2">
                        <Video className="w-4 h-4 text-amber-600" />
                        <span className="text-xs font-extrabold text-slate-900">TikTok / Reels Video Script</span>
                      </div>
                      <button
                        onClick={() => handleCopy(
                          `HOOK: ${output.tikTokScript?.hook}\nVISUALS: ${output.tikTokScript?.visuals}\nVOICEOVER: ${output.tikTokScript?.audioScript}`,
                          'tt'
                        )}
                        className="text-[10px] text-slate-500 hover:text-slate-800 flex items-center gap-1 font-semibold"
                      >
                        {copiedKey === 'tt' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        <span>Copy Script</span>
                      </button>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <div className="p-2.5 rounded-xl bg-slate-900 text-white border border-slate-800">
                        <span className="text-[10px] font-bold uppercase text-amber-400 block mb-0.5">
                          ⚡ 3-Sec Visual Hook:
                        </span>
                        <p className="font-semibold text-white">"{output.tikTokScript?.hook}"</p>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                        <span className="text-[10px] font-bold uppercase text-slate-500 block mb-0.5">
                          🎥 Scene & Visual Notes:
                        </span>
                        <p className="text-slate-700">{output.tikTokScript?.visuals}</p>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                        <span className="text-[10px] font-bold uppercase text-indigo-700 block mb-0.5">
                          🗣️ Voiceover Audio Script:
                        </span>
                        <p className="text-slate-800 italic font-medium">"{output.tikTokScript?.audioScript}"</p>
                      </div>
                    </div>

                  </div>
                </div>
              </>
            )}

          </div>

        </div>
      )}

    </div>
  );
};
