import { useState } from 'react';
import { ExternalLink, ChevronDown, ChevronUp, Download, Filter } from 'lucide-react';
import { CategorizedPost } from '../types';

const CATEGORY_STYLES: Record<string, string> = {
  'Pain & Anger': 'bg-red-500/20 text-red-300 border-red-500/30',
  'Opportunities': 'bg-green-500/20 text-green-300 border-green-500/30',
  'Money Talk': 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  'Advice Seeking': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  'Other': 'bg-slate-500/20 text-slate-300 border-slate-500/30',
};

const SENTIMENT_STYLES: Record<string, string> = {
  positive: 'text-green-400',
  negative: 'text-red-400',
  neutral: 'text-slate-400',
};

interface Props {
  posts: CategorizedPost[];
}

export default function ResultsTable({ posts }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterSentiment, setFilterSentiment] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'score' | 'date' | 'confidence'>('score');

  const categories = ['all', ...Array.from(new Set(posts.map(p => p.category)))];
  const sentiments = ['all', 'positive', 'negative', 'neutral'];

  const filtered = posts
    .filter(p => filterCategory === 'all' || p.category === filterCategory)
    .filter(p => filterSentiment === 'all' || p.sentiment === filterSentiment)
    .sort((a, b) => {
      if (sortBy === 'score') return b.score - a.score;
      if (sortBy === 'date') return b.createdUtc - a.createdUtc;
      return b.confidence - a.confidence;
    });

  const exportCSV = () => {
    const headers = ['Title', 'Subreddit', 'Category', 'Sentiment', 'Score', 'Comments', 'Confidence', 'Reasoning', 'URL'];
    const rows = filtered.map(p => [
      `"${p.title.replace(/"/g, '""')}"`,
      p.subreddit,
      p.category,
      p.sentiment,
      p.score,
      p.numComments,
      p.confidence.toFixed(2),
      `"${p.reasoning.replace(/"/g, '""')}"`,
      p.permalink,
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reddit-research-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(filtered, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reddit-research-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      {/* Filters */}
      <div className="p-4 border-b border-slate-800 flex flex-wrap items-center gap-3">
        <Filter className="w-4 h-4 text-slate-500" />

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {categories.map(c => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>)}
        </select>

        <select
          value={filterSentiment}
          onChange={(e) => setFilterSentiment(e.target.value)}
          className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {sentiments.map(s => <option key={s} value={s}>{s === 'all' ? 'All Sentiments' : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="score">Sort by Score</option>
          <option value="date">Sort by Date</option>
          <option value="confidence">Sort by Confidence</option>
        </select>

        <div className="flex-1" />

        <div className="flex gap-2">
          <button
            onClick={exportCSV}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-sm text-slate-300 transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
          <button
            onClick={exportJSON}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-sm text-slate-300 transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> JSON
          </button>
        </div>
      </div>

      {/* Count */}
      <div className="px-4 py-2 bg-slate-850 text-xs text-slate-500 border-b border-slate-800">
        Showing {filtered.length} of {posts.length} posts
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800 text-left text-xs font-medium text-slate-500 uppercase">
              <th className="px-4 py-3">Post</th>
              <th className="px-4 py-3 w-32">Category</th>
              <th className="px-4 py-3 w-24">Sentiment</th>
              <th className="px-4 py-3 w-20">Score</th>
              <th className="px-4 py-3 w-24">Confidence</th>
              <th className="px-4 py-3 w-12"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filtered.map(post => (
              <>
                <tr
                  key={post.id}
                  className="hover:bg-slate-850/50 transition-colors cursor-pointer"
                  onClick={() => setExpandedId(expandedId === post.id ? null : post.id)}
                >
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-200 text-sm line-clamp-2">{post.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      r/{post.subreddit} · {post.author} · {new Date(post.createdUtc * 1000).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${CATEGORY_STYLES[post.category] || CATEGORY_STYLES['Other']}`}>
                      {post.category}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-sm font-medium capitalize ${SENTIMENT_STYLES[post.sentiment]}`}>
                      {post.sentiment}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-300">{post.score.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 rounded-full"
                          style={{ width: `${post.confidence * 100}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-500">{(post.confidence * 100).toFixed(0)}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {expandedId === post.id ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                  </td>
                </tr>
                {expandedId === post.id && (
                  <tr className="bg-slate-850/30">
                    <td colSpan={6} className="px-4 py-4">
                      <div className="space-y-3">
                        <div>
                          <div className="text-xs font-medium text-slate-500 uppercase mb-1">AI Reasoning</div>
                          <div className="text-sm text-slate-300">{post.reasoning}</div>
                        </div>
                        {post.selftext && (
                          <div>
                            <div className="text-xs font-medium text-slate-500 uppercase mb-1">Content Preview</div>
                            <div className="text-sm text-slate-400 line-clamp-4">{post.selftext}</div>
                          </div>
                        )}
                        <div className="flex items-center gap-4">
                          <a
                            href={post.permalink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            View on Reddit
                          </a>
                          <span className="text-xs text-slate-600">{post.numComments} comments</span>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
