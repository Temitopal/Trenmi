import React, { useState } from 'react';
import { 
  BookmarkCheck, 
  Trash2, 
  Copy, 
  Check, 
  Download, 
  Search, 
  TrendingUp, 
  Lightbulb, 
  PenTool, 
  Repeat, 
  FileText,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { SavedItem } from '../types';

interface SavedLibraryViewProps {
  savedItems: SavedItem[];
  onRemoveSavedItem: (id: string) => void;
  onClearAll: () => void;
  onNavigate: (tab: string, extraData?: any) => void;
}

export const SavedLibraryView: React.FC<SavedLibraryViewProps> = ({
  savedItems,
  onRemoveSavedItem,
  onClearAll,
  onNavigate
}) => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'trend' | 'idea' | 'caption' | 'repurpose'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredItems = savedItems.filter((item) => {
    const matchesFilter = activeFilter === 'all' || item.type === activeFilter;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportAllJSON = () => {
    const jsonStr = JSON.stringify(savedItems, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Trenmi_Library_Backup_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold mb-2">
            <BookmarkCheck className="w-3.5 h-3.5 text-indigo-600" />
            <span>Saved Assets & History</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Your Content Library ({savedItems.length})
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Access bookmarked trends, saved ideas, captions, and repurposed social posts anytime.
          </p>
        </div>

        {savedItems.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleExportAllJSON}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-200"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>

            <button
              onClick={onClearAll}
              className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-rose-200"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
          </div>
        )}
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {[
            { id: 'all', label: 'All Assets' },
            { id: 'trend', label: 'Trends' },
            { id: 'idea', label: 'Ideas' },
            { id: 'caption', label: 'Captions' },
            { id: 'repurpose', label: 'Repurposed' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${
                activeFilter === tab.id
                  ? 'bg-indigo-600 text-white font-bold shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Library Grid */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-white hover:border-indigo-300 border border-slate-200 rounded-2xl p-5 flex flex-col justify-between transition-all space-y-3 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                    item.type === 'trend' ? 'bg-amber-100 text-amber-800' :
                    item.type === 'idea' ? 'bg-indigo-100 text-indigo-800' :
                    item.type === 'caption' ? 'bg-purple-100 text-purple-800' :
                    'bg-emerald-100 text-emerald-800'
                  }`}>
                    {item.type}
                  </span>

                  <button
                    onClick={() => onRemoveSavedItem(item.id)}
                    className="p-1 rounded text-slate-400 hover:text-rose-600 transition-colors"
                    title="Delete item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h3 className="text-sm font-bold text-slate-900 mb-2">
                  {item.title}
                </h3>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 max-h-36 overflow-y-auto whitespace-pre-wrap leading-relaxed font-sans">
                  {item.type === 'caption' && (item.data as any).body}
                  {item.type === 'trend' && (item.data as any).summary}
                  {item.type === 'idea' && `Hook: "${(item.data as any).hook}"\n\nConcept: ${(item.data as any).concept}`}
                  {item.type === 'repurpose' && (item.data as any).instagramCaption}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                <span>Saved {new Date(item.savedAt).toLocaleDateString()}</span>
                <button
                  onClick={() => {
                    const text = JSON.stringify(item.data, null, 2);
                    handleCopy(text, item.id);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold flex items-center gap-1 transition-colors"
                >
                  {copiedId === item.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>Copy Raw</span>
                </button>
              </div>

            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-8 shadow-xs">
          <BookmarkCheck className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No saved items found</h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">Bookmark trends or save generated content to see them stored here.</p>
          <button
            onClick={() => onNavigate('ideas')}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 shadow-xs"
          >
            Start Generating Content
          </button>
        </div>
      )}

    </div>
  );
};
