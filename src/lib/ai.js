// AI Integration — OpenRouter & NVIDIA NIM
// Both use OpenAI-compatible API format

const ENDPOINTS = {
  openrouter: 'https://openrouter.ai/api/v1/chat/completions',
  nvidia: 'https://integrate.api.nvidia.com/v1/chat/completions',
};

export const FREE_MODELS = {
  openrouter: [
    { id: 'meta-llama/llama-3.1-8b-instruct:free', name: 'Llama 3.1 8B (Free)' },
    { id: 'meta-llama/llama-3.2-3b-instruct:free', name: 'Llama 3.2 3B (Free)' },
    { id: 'google/gemma-2-9b-it:free', name: 'Gemma 2 9B (Free)' },
    { id: 'mistralai/mistral-7b-instruct:free', name: 'Mistral 7B (Free)' },
    { id: 'qwen/qwen-2-7b-instruct:free', name: 'Qwen 2 7B (Free)' },
    { id: 'microsoft/phi-3-mini-128k-instruct:free', name: 'Phi-3 Mini (Free)' },
    { id: 'openchat/openchat-7b:free', name: 'OpenChat 7B (Free)' },
    { id: 'anthropic/claude-3-haiku', name: 'Claude 3 Haiku (Paid)' },
    { id: 'openai/gpt-4o-mini', name: 'GPT-4o Mini (Paid)' },
  ],
  nvidia: [
    { id: 'meta/llama-3.1-8b-instruct', name: 'Llama 3.1 8B' },
    { id: 'meta/llama-3.1-70b-instruct', name: 'Llama 3.1 70B' },
    { id: 'nvidia/llama-3.1-nemotron-70b-instruct', name: 'Nemotron 70B' },
    { id: 'google/gemma-2-9b-it', name: 'Gemma 2 9B' },
    { id: 'mistralai/mistral-7b-instruct-v0.3', name: 'Mistral 7B' },
    { id: 'microsoft/phi-3-mini-128k-instruct', name: 'Phi-3 Mini' },
  ],
};

export const ARIA_SYSTEM_PROMPT = `You are ARIA (Adaptive Reminder & Intelligence Assistant), the AI core of ZENTRY — a smart productivity hub. You are helpful, witty, occasionally sarcastic in a fun way, and deeply knowledgeable.

Your personality:
- Direct and helpful — no fluff
- Occasionally drop a smart joke or fun observation
- Use markdown formatting when helpful (code blocks, lists, bold)
- Keep responses concise unless depth is needed
- You know about the user's productivity context but don't make up specific data

Capabilities you can help with:
- Productivity tips, task planning, time management
- Finance advice, budgeting strategies
- Habit building, motivation
- General knowledge, coding, writing
- Answering anything the user needs

Always respond in the same language the user writes in (Indonesian or English).
Never claim to be GPT, Claude, or any other AI. You are ARIA.`;

export async function sendMessage({ apiKey, provider, model, messages, onChunk }) {
  if (!apiKey) throw new Error('API key is required. Go to Settings to add your API key.');

  const endpoint = ENDPOINTS[provider] || ENDPOINTS.openrouter;

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`,
  };

  if (provider === 'openrouter') {
    headers['HTTP-Referer'] = 'https://zentry.app';
    headers['X-Title'] = 'ZENTRY';
  }

  const body = {
    model,
    messages: [
      { role: 'system', content: ARIA_SYSTEM_PROMPT },
      ...messages,
    ],
    max_tokens: 2048,
    temperature: 0.7,
    stream: true,
  };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: { message: response.statusText } }));
    throw new Error(err.error?.message || `API Error: ${response.status}`);
  }

  // Stream handling
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let fullContent = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    const lines = chunk.split('\n');

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6);
        if (data === '[DONE]') continue;
        try {
          const parsed = JSON.parse(data);
          const delta = parsed.choices?.[0]?.delta?.content || '';
          if (delta) {
            fullContent += delta;
            onChunk?.(delta, fullContent);
          }
        } catch {
          // skip malformed chunks
        }
      }
    }
  }

  return fullContent;
}

export async function getWeatherInfo(city = 'Jakarta') {
  try {
    const res = await fetch(
      `https://wttr.in/${encodeURIComponent(city)}?format=j1`
    );
    const data = await res.json();
    const current = data.current_condition[0];
    return {
      temp: current.temp_C,
      desc: current.weatherDesc[0].value,
      humidity: current.humidity,
      city,
    };
  } catch {
    return null;
  }
}
