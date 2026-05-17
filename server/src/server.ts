import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { z } from 'zod';
import { searchSubreddits } from './reddit.js';
import { categorizePosts } from './llm.js';
import { buildDashboardData } from './dashboard.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// In-memory cache (simple, no auth needed)
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 1000 * 60 * 30; // 30 minutes

const SearchSchema = z.object({
  keyword: z.string().min(1).max(200),
  subreddits: z.array(z.string().min(1)).max(20).default([]),
  timeRange: z.enum(['day', 'week', 'month', 'year', 'all']).default('month'),
  sort: z.enum(['relevance', 'hot', 'top', 'new']).default('relevance'),
  limit: z.number().min(1).max(100).default(50),
});

app.post('/api/search', async (req, res) => {
  try {
    const body = SearchSchema.parse(req.body);
    const cacheKey = JSON.stringify(body);

    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return res.json({ cached: true, ...cached.data });
    }

    const posts = await searchSubreddits(
      body.keyword,
      body.subreddits,
      body.timeRange,
      body.sort,
      body.limit
    );

    const result = { posts, total: posts.length };
    cache.set(cacheKey, { data: result, timestamp: Date.now() });

    res.json({ cached: false, ...result });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/analyze', async (req, res) => {
  try {
    const { posts } = req.body;
    if (!Array.isArray(posts) || posts.length === 0) {
      return res.status(400).json({ error: 'Posts array required' });
    }

    const categorized = await categorizePosts(posts);
    const dashboard = buildDashboardData(categorized);

    res.json({ categorized, dashboard });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/full-research', async (req, res) => {
  try {
    const body = SearchSchema.parse(req.body);

    const posts = await searchSubreddits(
      body.keyword,
      body.subreddits,
      body.timeRange,
      body.sort,
      body.limit
    );

    const categorized = await categorizePosts(posts);
    const dashboard = buildDashboardData(categorized);

    res.json({ posts: categorized, dashboard });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', reddit: !!process.env.REDDIT_CLIENT_ID, llm: !!process.env.LLM_API_KEY });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Reddit Research Server running on port ${PORT}`);
});
