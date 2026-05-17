import snoowrap from 'snoowrap';
import { RedditPost } from './types.js';

let _reddit: snoowrap | null = null;

function getRedditClient(): snoowrap {
  if (!_reddit) {
    const { REDDIT_CLIENT_ID, REDDIT_CLIENT_SECRET, REDDIT_USERNAME, REDDIT_PASSWORD } = process.env;
    if (!REDDIT_CLIENT_ID || !REDDIT_CLIENT_SECRET || !REDDIT_USERNAME || !REDDIT_PASSWORD) {
      throw new Error('Reddit OAuth credentials not configured. Set REDDIT_CLIENT_ID, REDDIT_CLIENT_SECRET, REDDIT_USERNAME, REDDIT_PASSWORD in .env');
    }
    _reddit = new snoowrap({
      userAgent: 'reddit-research-bot/1.0',
      clientId: REDDIT_CLIENT_ID,
      clientSecret: REDDIT_CLIENT_SECRET,
      username: REDDIT_USERNAME,
      password: REDDIT_PASSWORD,
    });
    _reddit.config({ requestDelay: 1000 });
  }
  return _reddit;
}

export async function searchSubreddits(
  keyword: string,
  subreddits: string[],
  timeRange: string,
  sort: string,
  limit: number
): Promise<RedditPost[]> {
  const query = subreddits.length > 0 
    ? `${keyword} subreddit:${subreddits.join('+')}` 
    : keyword;

  const posts = await reddit.search({
    query,
    time: timeRange as any,
    sort: sort as any,
    limit: Math.min(limit, 100),
  });

  return posts.map((post: any) => ({
    id: post.id,
    title: post.title,
    selftext: post.selftext || '',
    author: post.author.name,
    subreddit: post.subreddit.display_name,
    score: post.score,
    numComments: post.num_comments,
    createdUtc: post.created_utc,
    permalink: `https://reddit.com${post.permalink}`,
    url: post.url,
  }));
}
