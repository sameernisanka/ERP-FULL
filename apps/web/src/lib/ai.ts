const FREE_MODEL_KEYS: Record<string, string | undefined> = {
  "gpt-3.5-turbo": process.env.OPENAI_API_KEY,
  "claude-3-haiku": process.env.ANTHROPIC_API_KEY,
  "gemini-1.5-flash": process.env.GOOGLE_API_KEY,
  "llama-3-8b": process.env.GROQ_API_KEY,
  "mistral-7b": process.env.MISTRAL_API_KEY,
  "deepseek-coder": process.env.DEEPSEEK_API_KEY,
  "cohere-command-light": process.env.COHERE_API_KEY,
};

const PAID_MODEL_KEYS: Record<string, string | undefined> = {
  "gpt-4o": process.env.OPENAI_PRO_API_KEY,
  "gpt-4-turbo": process.env.OPENAI_PRO_API_KEY,
  "claude-3-opus": process.env.ANTHROPIC_PRO_API_KEY,
  "claude-3-sonnet": process.env.ANTHROPIC_PRO_API_KEY,
  "gemini-1.5-pro": process.env.GOOGLE_PRO_API_KEY,
  "llama-3-70b": process.env.GROQ_PRO_API_KEY,
  "mistral-large": process.env.MISTRAL_PRO_API_KEY,
  "cohere-command-r-plus": process.env.COHERE_PRO_API_KEY,
};

export function getModelApiKey(modelId: string): string | undefined {
  return FREE_MODEL_KEYS[modelId] || PAID_MODEL_KEYS[modelId];
}

export function isPaidModel(modelId: string): boolean {
  return modelId in PAID_MODEL_KEYS;
}

export async function executeAiTask(
  modelId: string,
  prompt: string
): Promise<string> {
  const apiKey = getModelApiKey(modelId);
  if (!apiKey) throw new Error(`No API key configured for model: ${modelId}`);

  const isPaid = isPaidModel(modelId);

  if (modelId.startsWith("gpt")) {
    return callOpenAI(apiKey, modelId, prompt, isPaid);
  }
  if (modelId.startsWith("claude")) {
    return callAnthropic(apiKey, modelId, prompt);
  }
  if (modelId.startsWith("gemini")) {
    return callGoogle(apiKey, modelId, prompt);
  }

  return mockAiResponse(modelId, prompt);
}

async function callOpenAI(
  apiKey: string,
  model: string,
  prompt: string,
  _isPaid: boolean
): Promise<string> {
  try {
    const baseUrl = _isPaid
      ? process.env.OPENAI_PRO_BASE_URL || "https://api.openai.com/v1"
      : "https://api.openai.com/v1";

    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    const data = await res.json();
    return data.choices?.[0]?.message?.content || "No response";
  } catch (error) {
    throw new Error(`OpenAI API error: ${error}`);
  }
}

async function callAnthropic(
  apiKey: string,
  model: string,
  prompt: string
): Promise<string> {
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 2000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const data = await res.json();
    return data.content?.[0]?.text || "No response";
  } catch (error) {
    throw new Error(`Anthropic API error: ${error}`);
  }
}

async function callGoogle(
  apiKey: string,
  model: string,
  prompt: string
): Promise<string> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "No response";
  } catch (error) {
    throw new Error(`Google AI API error: ${error}`);
  }
}

async function mockAiResponse(_model: string, prompt: string): Promise<string> {
  return `[${_model}] Processing: ${prompt.substring(0, 100)}...\n\nResponse: Task completed successfully. (Mock mode - configure API key for real responses)`;
}
