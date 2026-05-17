# RedditScope — Reddit Research Dashboard

A personal Reddit research tool that searches across subreddits, categorizes posts with AI, and visualizes insights.

## Features

- **Multi-subreddit search** — Search across up to 20 subreddits at once
- **AI categorization** — Automatically labels posts as Pain & Anger, Opportunities, Money Talk, Advice Seeking, or Other
- **Sentiment analysis** — Positive, negative, or neutral classification
- **Interactive dashboards** — Pie charts, bar charts, timeline graphs
- **Export** — Download results as CSV or JSON
- **Flexible LLM support** — Works with any OpenAI-compatible API

## Quick Start

### 1. Reddit OAuth Setup

1. Go to [reddit.com/prefs/apps](https://www.reddit.com/prefs/apps)
2. Click "create another app..."
3. Select **"script"** type
4. Name it "RedditScope" (or anything)
5. Set redirect URI to `http://localhost:8080`
6. Copy the **client ID** (under the app name) and **client secret**

### 2. LLM Provider Setup

Choose any OpenAI-compatible provider:

| Provider | Base URL | Model Example | Notes |
|----------|----------|---------------|-------|
| **OpenAI** | `https://api.openai.com/v1` | `gpt-4o-mini` | Fast, reliable |
| **OpenRouter** | `https://openrouter.ai/api/v1` | `anthropic/claude-3-haiku` | Access to many models |
| **Gemini** | `https://generativelanguage.googleapis.com/v1beta/openai/` | `gemini-1.5-flash` | Google's free tier generous |
| **Local (Ollama)** | `http://localhost:11434/v1` | `llama3` | Runs locally, zero cost |
| **NVIDIA NIM** | `https://integrate.api.nvidia.com/v1` | `nvidia/llama-3.1-nemotron-70b` | Free tier available |

### 3. Install & Run

```bash
# Install dependencies for both server and client
npm run install:all

# Configure environment
cp server/.env.example server/.env
# Edit server/.env with your credentials

# Terminal 1: Start server
cd server && npm run dev

# Terminal 2: Start client
cd client && npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Environment Variables

```env
# Reddit (required)
REDDIT_CLIENT_ID=xxx
REDDIT_CLIENT_SECRET=xxx
REDDIT_USERNAME=your_reddit_username
REDDIT_PASSWORD=your_reddit_password

# LLM (required)
LLM_BASE_URL=https://api.openai.com/v1
LLM_API_KEY=sk-xxx
LLM_MODEL=gpt-4o-mini

# Server (optional)
PORT=3001
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Check Reddit + LLM connectivity |
| `/api/search` | POST | Search Reddit only |
| `/api/analyze` | POST | Categorize existing posts |
| `/api/full-research` | POST | Search + categorize in one call |

## Cost Estimates

Categorizing 50 posts with GPT-4o-mini costs approximately **$0.02–$0.05**.
With Gemini Flash free tier or local Ollama, cost is **$0**.

## Project Structure

```
reddit-research/
├── server/
│   ├── src/
│   │   ├── server.ts      # Express API
│   │   ├── reddit.ts      # snoowrap client
│   │   ├── llm.ts         # OpenAI-compatible LLM client
│   │   ├── dashboard.ts   # Analytics aggregation
│   │   └── types.ts       # Shared types
│   └── .env               # Your credentials
├── client/
│   └── src/
│       ├── App.tsx
│       ├── api.ts
│       └── components/
│           ├── SearchPanel.tsx
│           ├── Charts.tsx
│           └── ResultsTable.tsx
```

## License

MIT — Personal use only.
