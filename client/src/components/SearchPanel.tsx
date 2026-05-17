import { useState } from 'react';
import { Search, Plus, X, Clock, ArrowDownUp, Hash } from 'lucide-react';
import { SearchRequest } from '../api';

const PRESET_SUBREDDITS = [
  'startups', 'entrepreneur', 'smallbusiness', 'marketing',
  'SaaS', 'sidehustle', 'passive_income', 'indiehackers',
  'webdev', 'programming', 'technology', 'personalfinance'
];

const TIME_RANGES = [
  { value: 'day', label: 'Last 24h' },
  { value: 'week', label: 'Last Week' },
  { value: 'month', label: 'Last Month' },
  { value: 'year', label: 'Last Year' },
  { value: 'all', label: 'All Time' },
] as const;

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'hot', label: 'Hot' },
  { value: 'top', label: 'Top' },
  { value: 'new', label: 'New' },
] as const;

interface Props {
  onSearch: (req: SearchRequest) => void;
  loading: boolean;
}

export default function SearchPanel({ onSearch, loading }: Props) {
  const [keyword, setKeyword] = useState('');
  const [subreddits, setSubreddits] = useState<string[]>(['startups', 'entrepreneur']);
  const [customSub, setCustomSub] = useState('');
  const [timeRange, setTimeRange] = useState<SearchRequest['timeRange']>('month');
  const [sort, setSort] = useState<SearchRequest['sort']>('relevance');
  const [limit, setLimit] = useState(50);

  const addSubreddit = (sub: string) => {
    const clean = sub.toLowerCase().replace(/^r\//, '').trim();
    if (clean && !subreddits.includes(clean) && subreddits.length < 20) {
      setSubreddits([...subreddits, clean]);
    }
    setCustomSub('');
  };

  const removeSubreddit = (sub: string) => {
    setSubreddits(subreddits.filter(s => s !== sub));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;
    onSearch({ keyword: keyword.trim(), subreddits, timeRange, sort, limit });
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">
      <form onSubmit={handleSubmit}>
        {/* Keyword */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-400 mb-2">Search Keyword</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="e.g. pricing strategy, customer acquisition, burnout..."
              className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Subreddits */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-400 mb-2">
            Subreddits ({subreddits.length}/20)
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {subreddits.map(sub => (
              <span key={sub} className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-500/20 text-indigo-300 rounded-full text-sm border border-indigo-500/30">
                r/{sub}
                <button type="button" onClick={() => removeSubreddit(sub)} className="hover:text-indigo-200">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={customSub}
              onChange={(e) => setCustomSub(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSubreddit(customSub))}
              placeholder="Add subreddit..."
              className="flex-1 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="button"
              onClick={() => addSubreddit(customSub)}
              className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            {PRESET_SUBREDDITS.filter(s => !subreddits.includes(s)).map(sub => (
              <button
                key={sub}
                type="button"
                onClick={() => addSubreddit(sub)}
                className="px-2 py-1 text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-md text-slate-400 transition-colors"
              >
                + r/{sub}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-400 mb-2">
              <Clock className="w-4 h-4" /> Time Range
            </label>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as SearchRequest['timeRange'])}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {TIME_RANGES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-400 mb-2">
              <ArrowDownUp className="w-4 h-4" /> Sort By
            </label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SearchRequest['sort'])}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {SORT_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-400 mb-2">
              <Hash className="w-4 h-4" /> Limit
            </label>
            <select
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {[10, 25, 50, 75, 100].map(n => <option key={n} value={n}>{n} posts</option>)}
            </select>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || !keyword.trim()}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium rounded-lg transition-all flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Researching...
            </>
          ) : (
            <>
              <Search className="w-5 h-5" />
              Run Research
            </>
          )}
        </button>
      </form>
    </div>
  );
}
