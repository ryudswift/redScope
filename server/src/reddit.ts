import { RedditPost } from './types.js';

const BASE_URL = 'https://www.reddit.com';
const USER_AGENT = 'RedditScope/1.0 (research tool)';
const REQUEST_DELAY = 1500;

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
    selftext: data.selftext || '',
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
  const subParam = subreddits.length > 0 ? subreddits.join('+') : 'all';
  const url = `${BASE_URL}/r/${subParam}/search.json?q=${encodeURIComponent(keyword)}&sort=${sort}&t=${timeRange}&limit=${Math.min(limit, 100)}&raw_json=1`;

  const response = await rateLimitedFetch(url);
  const json = await response.json();

  if (!json?.data?.children) {
    return [];
  }

  return json.data.children.map(mapRedditPost);
}
