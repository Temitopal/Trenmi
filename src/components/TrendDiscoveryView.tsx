import React, { useState, useRef, useEffect } from 'react';
import { 
  TrendingUp, 
  Search, 
  Filter, 
  Sparkles, 
  Flame, 
  Bookmark, 
  BookmarkCheck, 
  Share2, 
  Copy, 
  Check, 
  Lightbulb, 
  RefreshCw, 
  ExternalLink,
  ChevronRight,
  Zap,
  Globe,
  Calendar,
  ChevronDown,
  Clock
} from 'lucide-react';
import { Trend, TrendCategory } from '../types';

interface TrendDiscoveryViewProps {
  trends: Trend[];
  onSaveTrend: (trend: Trend) => void;
  savedTrendIds: string[];
  onSelectTrendForContent: (trendTitle: string) => void;
  onRefreshLiveTrends: (category: TrendCategory, query: string) => Promise<void>;
  isLoadingLiveTrends: boolean;
}

const CATEGORIES: TrendCategory[] = [
  'All',
  'Technology',
  'Business',
  'AI',
  'Fashion',
  'Local Business',
  'Entertainment',
  'Sports',
  'Education'
];

const TIME_RANGES = [
  'All Time',
  'Last 1 Hour',
  'Last 6 Hours',
  'Last 12 Hours',
  'Last 24 Hours',
  'Today',
  'Yesterday',
  'Last 3 Days',
  'Last 5 Days',
  'Last 7 Days',
  'Last 14 Days',
  'Last 30 Days',
  'This Week',
  'This Month',
  'Custom Date Range'
];

export const TrendDiscoveryView: React.FC<TrendDiscoveryViewProps> = ({
  trends,
  onSaveTrend,
  savedTrendIds,
  onSelectTrendForContent,
  onRefreshLiveTrends,
  isLoadingLiveTrends
}) => {
  const [selectedCategory, setSelectedCategory] = useState<TrendCategory>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>('All Time');
  const [isTimeDropdownOpen, setIsTimeDropdownOpen] = useState(false);
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  const timeDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (timeDropdownRef.current && !timeDropdownRef.current.contains(event.target as Node)) {
        setIsTimeDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter trends
  const filteredTrends = trends.filter((trend) => {
    const matchesCategory = selectedCategory === 'All' || trend.category === selectedCategory;
    const matchesSearch = 
      trend.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trend.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trend.keyTakeaways.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleLiveSearch = () => {
    onRefreshLiveTrends(selectedCategory, searchQuery);
  };

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      
      {/* Page Header */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 text-xs font-semibold mb-1">
              <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>Real-Time Trends</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Trend Discovery
            </h1>
            <p className="text-sm text-slate-500 leading-relaxed">
              Spot trending topics before they saturate using AI Search Grounding.
            </p>
          </div>

          {/* Live Grounded Refresh Button */}
          <button
            onClick={handleLiveSearch}
            disabled={isLoadingLiveTrends}
            className="shrink-0 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm flex items-center gap-2 justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${isLoadingLiveTrends ? 'animate-spin' : ''}`} />
            <span>{isLoadingLiveTrends ? 'Scanning Live Web...' : 'Scan Live Trends'}</span>
          </button>
        </div>
      </div>

      {/* Filter Category Pills & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.02)] space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          
          {/* Search Box */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLiveSearch()}
              placeholder="Search keywords (e.g. fashion, AI tools, local restaurant)..."
              className="w-full bg-slate-50 border border-slate-200/80 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Time Range Filter */}
          <div className="relative w-full sm:w-auto" ref={timeDropdownRef}>
            <button
              onClick={() => setIsTimeDropdownOpen(!isTimeDropdownOpen)}
              className="w-full sm:w-48 px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 font-medium text-sm rounded-lg border border-slate-200/80 transition-colors flex items-center justify-between"
            >
              <div className="flex items-center gap-2 truncate">
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="truncate">{selectedTimeRange === 'Custom Date Range' && customStartDate ? `${customStartDate} - ${customEndDate || '...'}` : selectedTimeRange}</span>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
            </button>

            {isTimeDropdownOpen && (
              <div className="absolute right-0 sm:left-auto left-0 top-full mt-2 w-full sm:w-56 bg-white border border-slate-200/80 rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] z-50 overflow-hidden flex flex-col origin-top-right">
                <div className="max-h-64 overflow-y-auto p-1.5 scrollbar-thin">
                  {TIME_RANGES.map(range => (
                    <button 
                      key={range}
                      onClick={() => { 
                        setSelectedTimeRange(range); 
                        if(range !== 'Custom Date Range') setIsTimeDropdownOpen(false); 
                      }}
                      className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-colors flex items-center justify-between ${selectedTimeRange === range ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-700 hover:bg-slate-50'}`}
                    >
                      <span>{range}</span>
                      {selectedTimeRange === range && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                    </button>
                  ))}
                </div>
                {selectedTimeRange === 'Custom Date Range' && (
                  <div className="p-3 border-t border-slate-100 bg-slate-50/50 space-y-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">Start Date</label>
                      <input 
                        type="date" 
                        value={customStartDate} 
                        onChange={e => setCustomStartDate(e.target.value)} 
                        className="w-full bg-white border border-slate-200 rounded-md px-2 py-1.5 text-sm text-slate-700 focus:outline-none focus:border-indigo-500 transition-colors" 
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">End Date</label>
                      <input 
                        type="date" 
                        value={customEndDate} 
                        onChange={e => setCustomEndDate(e.target.value)} 
                        className="w-full bg-white border border-slate-200 rounded-md px-2 py-1.5 text-sm text-slate-700 focus:outline-none focus:border-indigo-500 transition-colors" 
                      />
                    </div>
                    <button 
                      onClick={() => setIsTimeDropdownOpen(false)} 
                      disabled={!customStartDate || !customEndDate}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-md transition-colors"
                    >
                      Apply Range
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            onClick={handleLiveSearch}
            className="w-full sm:w-auto px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-sm rounded-lg border border-indigo-100 transition-colors"
          >
            Search
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-[11px] font-bold text-slate-400 uppercase mr-1 shrink-0 flex items-center gap-1">
            <Filter className="w-3 h-3" />
            <span>Filter:</span>
          </span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors ${
                selectedCategory === cat
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Loading state indicator */}
      {isLoadingLiveTrends && (
        <div className="p-8 rounded-2xl bg-white border border-amber-200 text-center space-y-3 shadow-xs">
          <div className="w-10 h-10 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <h3 className="text-sm font-bold text-amber-700">Scanning Real-Time Trends with Gemini Grounding</h3>
          <p className="text-xs text-slate-500">Analyzing current viral signals across news, social feeds, and SME search behaviors...</p>
        </div>
      )}

      {/* Trend Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredTrends.map((trend) => {
          const isSaved = savedTrendIds.includes(trend.id);
          return (
            <div
              key={trend.id}
              className="bg-white hover:border-indigo-300 border border-slate-200 rounded-2xl p-5 flex flex-col justify-between transition-all shadow-xs group"
            >
              <div>
                {/* Header Metadata */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-blue-100 text-blue-700">
                      {trend.category}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      • {trend.publishedAt}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-extrabold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-200 flex items-center gap-1">
                      <Flame className="w-3 h-3 fill-amber-500 text-amber-500" />
                      <span>{trend.viralScore}% Viral</span>
                    </span>

                    <button
                      onClick={() => onSaveTrend(trend)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        isSaved 
                          ? 'bg-amber-100 text-amber-700 border border-amber-300' 
                          : 'bg-slate-100 text-slate-500 hover:text-slate-800'
                      }`}
                      title={isSaved ? "Saved in library" : "Save trend"}
                    >
                      {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-base font-extrabold text-slate-900 leading-snug mb-2 group-hover:text-indigo-600 transition-colors">
                  {trend.title}
                </h3>

                {/* Summary */}
                <p className="text-xs text-slate-600 leading-relaxed mb-4 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  {trend.summary}
                </p>

                {/* Key Takeaways */}
                <div className="space-y-1.5 mb-4">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Key Creator Insights:
                  </span>
                  <ul className="space-y-1">
                    {trend.keyTakeaways.map((point, idx) => (
                      <li key={idx} className="text-xs text-slate-600 flex items-start gap-2">
                        <span className="text-amber-500 font-bold">•</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Viral Hook Idea Box */}
                {trend.viralHookIdea && (
                  <div className="p-3 rounded-xl bg-slate-900 text-white border border-slate-800 mb-4">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-400 uppercase mb-1">
                      <Zap className="w-3 h-3 text-amber-400" />
                      <span>Suggested Viral Video Hook:</span>
                    </div>
                    <p className="text-xs font-medium text-slate-100 italic">
                      "{trend.viralHookIdea}"
                    </p>
                  </div>
                )}
              </div>

              {/* Card Footer Actions */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
                <span className="text-[10px] text-slate-400 truncate">
                  Source: {trend.source}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopy(`${trend.title}\n\n${trend.summary}\n\nHook: ${trend.viralHookIdea}`, trend.id)}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-medium flex items-center gap-1 transition-colors"
                    title="Copy details"
                  >
                    {copiedId === trend.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    onClick={() => onSelectTrendForContent(trend.title)}
                    className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-100 transition-all hover:scale-105"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-amber-300" />
                    <span>Create Content</span>
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {filteredTrends.length === 0 && !isLoadingLiveTrends && (
        <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-8">
          <TrendingUp className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No trends found for this filter</h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">Try clearing your search query or run a live web search for fresh trends.</p>
          <button
            onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
            className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
          >
            Reset Filters
          </button>
        </div>
      )}

    </div>
  );
};
