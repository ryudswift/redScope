import { RedditPost } from './types.js';

const BASE_URL = 'https://www.reddit.com';
const USER_AGENT = 'RedditScope/1.0 (research tool)';
const REQUEST_DELAY = 1000;

let lastRequestTime = 0;

async function rateLimitedFetch(url: string): Promise<Response> {
  const now = Date.now();
  const wait = Math.max(0, REQUEST_DELAY - (now - lastRequestTime));
  if (wait > 0) {
    await new Promise(r => setTimeout(r, wait));
  }
  lastRequestTime = Date.now();

  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
  });

  if (!response.ok) {
    const text = await response.text();
    if (response.status === 429) {
      throw new Error('Reddit rate limited. Wait a moment and try again.');
    }
    if (text.includes('<!DOCTYPE html>')) {
      throw new Error(`Subreddit not found or private (HTTP ${response.status})`);
    }
    throw new Error(`Reddit API error: ${response.status}`);
  }

  return response;
}

function mapRedditPost(child: any): RedditPost {
  const data = child.data || child;
  return {
    id: data.id,
    title: data.title,
    selftext: (data.selftext || '').slice(0, 500),
    author: data.author,
    subreddit: data.subreddit,
    score: data.score,
    numComments: data.num_comments,
    createdUtc: data.created_utc,
    permalink: `https://reddit.com${data.permalink}`,
    url: data.url,
  };
}

export async function searchSubreddits(
  keyword: string,
  subreddits: string[],
  timeRange: string,
  sort: string,
  limit: number
): Promise<RedditPost[]> {
  const targets = subreddits.length > 0 ? subreddits : ['all'];
  const perSubLimit = Math.min(Math.ceil(limit / targets.length) + 5, 100);

  const results = await Promise.all(targets.map(async (sub) => {
    const url = `${BASE_URL}/r/${encodeURIComponent(sub)}/search.json?q=${encodeURIComponent(keyword)}&sort=${sort}&t=${timeRange}&limit=${perSubLimit}&restrict_sr=on&raw_json=1`;
    try {
      const response = await rateLimitedFetch(url);
      const json = await response.json();
      return json?.data?.children?.map(mapRedditPost) || [];
    } catch (err: any) {
      console.warn(`Failed to search r/${sub}: ${err.message}`);
      return [];
    }
  }));

  const seen = new Set<string>();
  const merged: RedditPost[] = [];
  for (const batch of results) {
    for (const post of batch) {
      if (!seen.has(post.id)) {
        seen.add(post.id);
        merged.push(post);
      }
    }
  }

  merged.sort((a, b) => b.score - a.score);
  return merged.slice(0, limit);
}
