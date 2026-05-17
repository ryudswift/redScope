import { useState } from 'react';
import { Search, BarChart3, Table2, Activity } from 'lucide-react';
import SearchPanel from './components/SearchPanel';
import Charts from './components/Charts';
import ResultsTable from './components/ResultsTable';
import { fullResearch, SearchRequest } from './api';
import { CategorizedPost, DashboardData } from './types';

type ViewMode = 'dashboard' | 'table';

export default function App() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [posts, setPosts] = useState<CategorizedPost[]>([]);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');

  const handleSearch = async (req: SearchRequest) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fullResearch(req);
      setPosts(result.posts);
      setDashboard(result.dashboard);
      setViewMode('dashboard');
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">RedditScope</h1>
                <p className="text-xs text-slate-500">Reddit Research Dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-1 bg-slate-800 rounded-lg p-1">
              <button
                onClick={() => setViewMode('dashboard')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'dashboard' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                Dashboard
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'table' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Table2 className="w-4 h-4" />
                Posts
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SearchPanel onSearch={handleSearch} loading={loading} />

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-300 text-sm">
            <strong>Error:</strong> {error}
          </div>
        )}

        {posts.length > 0 && dashboard && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {viewMode === 'dashboard' ? (
              <Charts data={dashboard} />
            ) : (
              <ResultsTable posts={posts} />
            )}
          </div>
        )}

        {!loading && posts.length === 0 && !error && (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-slate-600" />
            </div>
            <h2 className="text-xl font-semibold text-slate-300 mb-2">Start Your Research</h2>
            <p className="text-slate-500 max-w-md mx-auto">
              Enter a keyword and select subreddits to analyze. We'll pull posts, categorize them with AI, 
              and show you insights.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
