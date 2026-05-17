import { CategorizedPost, DashboardData, Category } from './types.js';

export function buildDashboardData(posts: CategorizedPost[]): DashboardData {
  const categories: Category[] = ['Pain & Anger', 'Opportunities', 'Money Talk', 'Advice Seeking', 'Other'];

  const categoryBreakdown = categories.reduce((acc, cat) => {
    acc[cat] = posts.filter(p => p.category === cat).length;
    return acc;
  }, {} as Record<Category, number>);

  const sentimentBreakdown = posts.reduce((acc, p) => {
    acc[p.sentiment] = (acc[p.sentiment] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const subredditBreakdown = posts.reduce((acc, p) => {
    acc[p.subreddit] = (acc[p.subreddit] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Group by day for timeline
  const timelineMap = new Map<string, Map<Category, number>>();
  posts.forEach(p => {
    const date = new Date(p.createdUtc * 1000).toISOString().split('T')[0];
    if (!timelineMap.has(date)) timelineMap.set(date, new Map());
    const catMap = timelineMap.get(date)!;
    catMap.set(p.category, (catMap.get(p.category) || 0) + 1);
  });

  const timeline: { date: string; count: number; category: Category }[] = [];
  timelineMap.forEach((catMap, date) => {
    catMap.forEach((count, category) => {
      timeline.push({ date, count, category });
    });
  });
  timeline.sort((a, b) => a.date.localeCompare(b.date));

  const topPosts = [...posts]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  return {
    totalPosts: posts.length,
    categoryBreakdown,
    sentimentBreakdown,
    subredditBreakdown,
    timeline,
    topPosts,
  };
}
