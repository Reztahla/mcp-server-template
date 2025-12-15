const express = require('express');
const axios = require('axios');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

const authenticateCodex = (req, res, next) => {
  const CODEX_API_KEY = process.env.CODEX_API_KEY;

  if (!CODEX_API_KEY) {
    return res.status(500).json({ error: 'Codex API key not configured' });
  }

  req.codexKey = CODEX_API_KEY;
  next();
};

app.get('/', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/mcp', authenticateCodex, async (req, res) => {
  const { method, params = {} } = req.body || {};

  if (!method) {
    return res.status(400).json({ error: 'Method is required' });
  }

  try {
    switch (method) {
      case 'generateCompletion':
        return await handleGenerateCompletion(req, res, params);
      case 'answerQuestion':
        return await handleAnswerQuestion(req, res, params);
      case 'searchCodeDocs':
        return await handleSearchCodeDocs(req, res, params);
      default:
        return res.status(400).json({ error: `Method ${method} not supported` });
    }
  } catch (error) {
    console.error(`Error processing ${method}:`, error.response?.data || error.message || error);
    const status = error.response?.status ?? 500;
    return res.status(status >= 400 ? status : 500).json({
      error: error.message || 'Internal server error'
    });
  }
});

function getOpenAIHeaders(apiKey) {
  return {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json'
  };
}

async function handleGenerateCompletion(req, res, params) {
  const { prompt, maxTokens = 256, temperature = 0.7, language = 'javascript' } = params;

  if (!prompt) {
    return res.status(400).json({ error: 'prompt is required' });
  }

  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        temperature,
        max_tokens: maxTokens,
        messages: [
          {
            role: 'system',
            content: `You are an expert ${language} coding assistant. Return concise, runnable code snippets.`
          },
          {
            role: 'user',
            content: prompt
          }
        ]
      },
      {
        headers: getOpenAIHeaders(req.codexKey)
      }
    );

    return res.json({
      completion: response.data.choices?.[0]?.message?.content?.trim(),
      model: response.data.model,
      tokens: response.data.usage?.total_tokens
    });
  } catch (error) {
    console.error('Codex completion error:', error.response?.data || error.message);
    throw new Error('Failed to generate code completion');
  }
}

async function handleAnswerQuestion(req, res, params) {
  const { question, context = '', maxTokens = 512 } = params;

  if (!question) {
    return res.status(400).json({ error: 'question is required' });
  }

  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        max_tokens: maxTokens,
        messages: [
          {
            role: 'system',
            content: 'You are a helpful coding assistant that provides concise, accurate answers to programming questions.'
          },
          {
            role: 'user',
            content: context ? `${context}\n\nQuestion: ${question}` : question
          }
        ]
      },
      {
        headers: getOpenAIHeaders(req.codexKey)
      }
    );

    return res.json({
      answer: response.data.choices?.[0]?.message?.content,
      model: response.data.model
    });
  } catch (error) {
    console.error('Question answering error:', error.response?.data || error.message);
    throw new Error('Failed to answer programming question');
  }
}

async function handleSearchCodeDocs(req, res, params) {
  const { query, language = 'javascript', limit = 5 } = params;

  if (!query) {
    return res.status(400).json({ error: 'query is required' });
  }

  try {
    const url = `https://api.github.com/search/code?q=${encodeURIComponent(query)}+language:${encodeURIComponent(language)}&per_page=${limit}`;
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${req.codexKey}`,
        Accept: 'application/vnd.github.v3+json'
      }
    });

    return res.json({
      results: response.data.items?.map((item) => ({
        title: item.name,
        path: item.path,
        url: item.html_url,
        repository: item.repository?.full_name
      })) || [],
      total_count: response.data.total_count
    });
  } catch (error) {
    console.error('Documentation search error:', error.response?.data || error.message);
    throw new Error('Failed to search code documentation');
  }
}

app.listen(PORT, () => {
  console.log(`Codex MCP Server running on port ${PORT}`);
});
