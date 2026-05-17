const API_BASE = '/api';

export interface SearchRequest {
  keyword: string;
  subreddits: string[];
  timeRange: 'day' | 'week' | 'month' | 'year' | 'all';
  sort: 'relevance' | 'hot' | 'top' | 'new';
  limit: number;
}

export interface RedditPost {
  id: string;
  title: string;
  selftext: string;
  author: string;
  subreddit: string;
  score: number;
  numComments: number;
  createdUtc: number;
  permalink: string;
  url: string;
}

export interface CategorizedPost extends RedditPost {
  category: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  reasoning: string;
  confidence: number;
}

export interface DashboardData {
  totalPosts: number;
  categoryBreakdown: Record<string, number>;
  sentimentBreakdown: Record<string, number>;
  subredditBreakdown: Record<string, number>;
  timeline: { date: string; count: number; category: string }[];
  topPosts: CategorizedPost[];
}

export async function searchPosts(req: SearchRequest): Promise<{ posts: RedditPost[]; total: number; cached: boolean }> {
  const res = await fetch(`${API_BASE}/search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function analyzePosts(posts: RedditPost[]): Promise<{ categorized: CategorizedPost[]; dashboard: DashboardData }> {
  const res = await fetch(`${API_BASE}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ posts }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function fullResearch(req: SearchRequest): Promise<{ posts: CategorizedPost[]; dashboard: DashboardData }> {
  const res = await fetch(`${API_BASE}/full-research`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function checkHealth(): Promise<{ status: string; reddit: boolean; llm: boolean }> {
  const res = await fetch(`${API_BASE}/health`);
  return res.json();
}
