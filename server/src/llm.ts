import { Category, CategorizedPost, RedditPost } from './types.js';

interface LLMResponse {
  category: Category;
  sentiment: 'positive' | 'negative' | 'neutral';
  reasoning: string;
  confidence: number;
}

const CATEGORIES: Category[] = ['Pain & Anger', 'Opportunities', 'Money Talk', 'Advice Seeking', 'Other'];

const SYSTEM_PROMPT = `You are a Reddit post analyst. Categorize each post into exactly one category and assess sentiment.

Categories:
- Pain & Anger: frustrations, complaints, problems, rants, things people hate or struggle with
- Opportunities: feature requests, unmet needs, market gaps, ideas, things people wish existed
- Money Talk: pricing, spending, budget, affordability, ROI, financial decisions
- Advice Seeking: how-to questions, recommendations, best practices, help requests
- Other: none of the above

Rules:
- Be precise. A post about "expensive software" goes to Money Talk, not Pain & Anger, unless it's primarily a rant.
- "Looking for alternatives" = Advice Seeking unless clearly about price.
- Sarcasm counts as negative sentiment.
- Return ONLY valid JSON. No markdown, no explanations outside JSON.

Output format for each post:
{
  "category": "Category Name",
  "sentiment": "positive|negative|neutral",
  "reasoning": "One sentence explaining why",
  "confidence": 0.0-1.0
}`;

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchWithRetry(
  url: string,
  options: RequestInit,
  maxRetries = 3
): Promise<Response> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);

      // If rate limited (429), wait and retry with exponential backoff
      if (response.status === 429) {
        const retryAfter = response.headers.get('retry-after');
        const delayMs = retryAfter 
          ? parseInt(retryAfter) * 1000 
          : Math.min(1000 * Math.pow(2, attempt), 30000); // Max 30s wait

        console.log(`Rate limited (429). Retrying in ${delayMs}ms... (attempt ${attempt + 1}/${maxRetries})`);
        await sleep(delayMs);
        continue;
      }

      // If server error (5xx), retry
      if (response.status >= 500 && attempt < maxRetries) {
        const delayMs = Math.min(1000 * Math.pow(2, attempt), 30000);
        console.log(`Server error (${response.status}). Retrying in ${delayMs}ms...`);
        await sleep(delayMs);
        continue;
      }

      return response;
    } catch (error: any) {
      lastError = error;
      if (attempt < maxRetries) {
        const delayMs = Math.min(1000 * Math.pow(2, attempt), 30000);
        console.log(`Network error. Retrying in ${delayMs}ms...`);
        await sleep(delayMs);
      }
    }
  }

  throw lastError || new Error('Max retries exceeded');
}

export async function categorizePosts(posts: RedditPost[]): Promise<CategorizedPost[]> {
  const baseUrl = (process.env.LLM_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta/openai/').replace(/\/$/, '');
  const apiKey = process.env.LLM_API_KEY!;
  const model = process.env.LLM_MODEL || 'gemini-3.1-flash-lite';

  // Batch posts to stay within token limits (8 posts per batch for Gemini free tier safety)
  const batchSize = 8;
  const batches: RedditPost[][] = [];
  for (let i = 0; i < posts.length; i += batchSize) {
    batches.push(posts.slice(i, i + batchSize));
  }

  const allResults: CategorizedPost[] = [];
  let batchNum = 0;

  for (const batch of batches) {
    batchNum++;
    console.log(`Processing batch ${batchNum}/${batches.length} (${batch.length} posts)...`);

    const userContent = batch.map((p, idx) => 
      `[${idx}] Title: ${p.title}\nBody: ${p.selftext.slice(0, 400)}`
    ).join('\n\n---\n\n');

    const response = await fetchWithRetry(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `Analyze these Reddit posts. Return a JSON array of results in the same order:\n\n${userContent}\n\nReturn format: [{"category": "...", "sentiment": "...", "reasoning": "...", "confidence": 0.9}, ...]` }
        ],
        temperature: 0.1,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`LLM API error: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    // Parse JSON from response (handle markdown code blocks)
    let results: LLMResponse[];
    try {
      const jsonMatch = content.match(/```json\n?([\s\S]*?)\n?```/) || content.match(/\[[\s\S]*\]/);
      const jsonStr = jsonMatch ? jsonMatch[1] || jsonMatch[0] : content;
      results = JSON.parse(jsonStr);
    } catch {
      const arrayMatch = content.match(/\[[\s\S]*\]/);
      if (arrayMatch) {
        results = JSON.parse(arrayMatch[0]);
      } else {
        console.warn('Failed to parse LLM response, using fallback categorization');
        results = batch.map(() => ({ category: 'Other', sentiment: 'neutral', reasoning: 'Parse failed', confidence: 0 }));
      }
    }

    const categorized = batch.map((post, idx) => {
      const result = results[idx] || { category: 'Other', sentiment: 'neutral', reasoning: 'Parse failed', confidence: 0 };
      return {
        ...post,
        category: CATEGORIES.includes(result.category as Category) ? result.category as Category : 'Other',
        sentiment: ['positive', 'negative', 'neutral'].includes(result.sentiment) ? result.sentiment as any : 'neutral',
        reasoning: result.reasoning || 'No reasoning provided',
        confidence: Math.min(Math.max(result.confidence || 0.5, 0), 1),
      };
    });

    allResults.push(...categorized);

    // Rate limit safety: wait between batches to stay under RPM
    // Gemini 3.1 Flash-Lite = 30 RPM = 1 request every 2 seconds
    // We wait 3 seconds to be safe
    if (batchNum < batches.length) {
      await sleep(3000);
    }
  }

  return allResults;
}
