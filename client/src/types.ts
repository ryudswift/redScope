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
