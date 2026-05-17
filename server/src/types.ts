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
  category: Category;
  sentiment: 'positive' | 'negative' | 'neutral';
  reasoning: string;
  confidence: number;
}

export type Category = 
  | 'Pain & Anger'
  | 'Opportunities'
  | 'Money Talk'
  | 'Advice Seeking'
  | 'Other';

export interface SearchRequest {
  keyword: string;
  subreddits: string[];
  timeRange: 'day' | 'week' | 'month' | 'year' | 'all';
  sort: 'relevance' | 'hot' | 'top' | 'new';
  limit: number;
}

export interface AnalyzeRequest {
  posts: RedditPost[];
}

export interface DashboardData {
  totalPosts: number;
  categoryBreakdown: Record<Category, number>;
  sentimentBreakdown: Record<string, number>;
  subredditBreakdown: Record<string, number>;
  timeline: { date: string; count: number; category: Category }[];
  topPosts: CategorizedPost[];
}
