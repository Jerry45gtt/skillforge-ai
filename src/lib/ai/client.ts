export interface AIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

function extractJson(raw: string): string {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  const firstBrace = raw.indexOf("{");
  const lastBrace = raw.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return raw.slice(firstBrace, lastBrace + 1);
  }
  return raw.trim();
}

async function callGemini(messages: AIMessage[], jsonMode: boolean): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured");

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const systemParts = messages
    .filter((m) => m.role === "system")
    .map((m) => ({ text: m.content }));

  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

  const body: Record<string, unknown> = {
    contents,
    generationConfig: {
      temperature: 0.7,
      ...(jsonMode ? { responseMimeType: "application/json" } : {}),
    },
  };

  if (systemParts.length > 0) {
    body.systemInstruction = { parts: systemParts };
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Empty response from Gemini API");
  }
  return text;
}

async function callOpenAICompatible(
  messages: AIMessage[],
  jsonMode: boolean,
  opts: { apiKey: string; baseUrl: string; model: string }
): Promise<string> {
  const res = await fetch(`${opts.baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${opts.apiKey}`,
    },
    body: JSON.stringify({
      model: opts.model,
      messages,
      temperature: 0.7,
      ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI-compatible API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error("Empty response from LLM API");
  }
  return text;
}

export async function generateAIText(
  messages: AIMessage[],
  options?: { jsonMode?: boolean }
): Promise<string> {
  const jsonMode = options?.jsonMode ?? false;
  const errors: string[] = [];

  if (process.env.GEMINI_API_KEY) {
    try {
      return await callGemini(messages, jsonMode);
    } catch (e) {
      errors.push(e instanceof Error ? e.message : String(e));
    }
  }

  if (process.env.GROQ_API_KEY) {
    try {
      return await callOpenAICompatible(messages, jsonMode, {
        apiKey: process.env.GROQ_API_KEY,
        baseUrl: "https://api.groq.com/openai/v1",
        model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
      });
    } catch (e) {
      errors.push(e instanceof Error ? e.message : String(e));
    }
  }

  if (process.env.OPENAI_API_KEY) {
    try {
      return await callOpenAICompatible(messages, jsonMode, {
        apiKey: process.env.OPENAI_API_KEY,
        baseUrl: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      });
    } catch (e) {
      errors.push(e instanceof Error ? e.message : String(e));
    }
  }

  if (errors.length === 0) {
    throw new Error(
      "AI-провайдер не настроен. Добавьте GEMINI_API_KEY (или GROQ_API_KEY / OPENAI_API_KEY) в переменные окружения .env."
    );
  }

  throw new Error(`Ошибка AI-провайдера: ${errors.join(" | ")}`);
}

export async function generateAIJson<T>(messages: AIMessage[]): Promise<T> {
  const raw = await generateAIText(messages, { jsonMode: true });
  const cleaned = extractJson(raw);
  return JSON.parse(cleaned) as T;
}
