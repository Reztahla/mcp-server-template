# Codex MCP Server Template

An Express-based MCP server that exposes a single `/mcp` endpoint for three Codex-style methods:
`generateCompletion`, `answerQuestion`, and `searchCodeDocs`. The server proxies requests to the
OpenAI API for completions and question answering, and uses the GitHub Search API for lightweight
documentation lookups.

## Prerequisites

- Node.js 18+
- A Codex/OpenAI API key (`CODEX_API_KEY`)

## Local Development

1. **Clone and configure**
   ```bash
   git clone <your-fork-url>
   cd mcp-server-template
   cp .env.example .env
   # edit .env and set CODEX_API_KEY
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the server**
   ```bash
   npm run dev    # watches for changes with nodemon
   # or
   npm start      # plain Node
   ```

4. **Call the MCP endpoint**
   ```bash
   curl -X POST http://localhost:3000/mcp \
     -H "Content-Type: application/json" \
     -d '{
       "method": "generateCompletion",
       "params": {"prompt": "Write a bubble sort in JavaScript"}
     }'
   ```

### Supported Methods

- `generateCompletion`
  - `prompt` (required): prompt text for the model
  - `language` (optional): defaults to `javascript`
  - `maxTokens` (optional): defaults to `256`
  - `temperature` (optional): defaults to `0.7`

- `answerQuestion`
  - `question` (required): programming question to answer
  - `context` (optional): any supporting text
  - `maxTokens` (optional): defaults to `512`

- `searchCodeDocs`
  - `query` (required): search text
  - `language` (optional): defaults to `javascript`
  - `limit` (optional): defaults to `5`

## Deployment

### Replit
1. Create a new **Node.js** Repl.
2. Add `index.js`, `package.json`, and `.env` (copy from `.env.example`).
3. Set `CODEX_API_KEY` as a Replit secret.
4. Click **Run**.

### Vercel
1. Push this code to GitHub.
2. Import the repo in Vercel.
3. Set the `CODEX_API_KEY` environment variable (and optional `PORT`).
4. Deploy. Vercel will serve `/mcp` from your deployment URL.

## Register with Poke

After deployment:
1. Visit `poke.com/settings/connections/integrations/new`.
2. Create an integration named **"Codex"**.
3. Set the webhook URL to `https://<your-deployment-domain>/mcp`.
4. Define the methods: `generateCompletion`, `answerQuestion`, `searchCodeDocs`.
5. Save and test the connection.

## Quick Tests

- Generate a completion for a sorting algorithm.
- Ask a question about React hooks.
- Search code documentation for a specific API using `searchCodeDocs`.

Feel free to extend the handler functions in `index.js` to add more MCP methods, richer validation,
or alternative model targets.
