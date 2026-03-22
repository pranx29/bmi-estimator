import {
  ANTHROPIC_API_URL,
  ANTHROPIC_VERSION,
  OPENROUTER_API_URL,
} from '../../constants/api.constants';
import { createApiError } from '../../utils/errorMessages';
import { useProviderStore } from '../../store/useProviderStore';

// ─── Anthropic native format ──────────────────────────────────────────────────

async function callAnthropic(body: object, apiKey: string): Promise<object> {
  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': ANTHROPIC_VERSION,
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try {
      const j = (await response.json()) as { error?: { message?: string } };
      message = j?.error?.message ?? message;
    } catch { /* ignore */ }
    throw createApiError(response.status, message);
  }

  return response.json() as Promise<object>;
}

// ─── OpenRouter (OpenAI-compatible) format ────────────────────────────────────

type AnthropicContentBlock =
  | { type: 'text'; text: string }
  | { type: 'image'; source: { type: 'base64'; media_type: string; data: string } };

type AnthropicMessage = {
  role: 'user' | 'assistant';
  content: string | AnthropicContentBlock[];
};

type AnthropicBody = {
  model?: string;
  max_tokens?: number;
  system?: string;
  messages: AnthropicMessage[];
};

function toOpenRouterMessages(body: AnthropicBody): object[] {
  const out: object[] = [];

  if (body.system) {
    out.push({ role: 'system', content: body.system });
  }

  for (const msg of body.messages) {
    if (typeof msg.content === 'string') {
      out.push({ role: msg.role, content: msg.content });
      continue;
    }

    const parts = msg.content.map((block) => {
      if (block.type === 'text') {
        return { type: 'text', text: block.text };
      }
      return {
        type: 'image_url',
        image_url: {
          url: `data:${block.source.media_type};base64,${block.source.data}`,
        },
      };
    });
    out.push({ role: msg.role, content: parts });
  }

  return out;
}

async function callOpenRouter(body: object, apiKey: string, model: string): Promise<object> {
  const b = body as AnthropicBody;

  const orBody = {
    model,
    max_tokens: b.max_tokens ?? 1024,
    messages: toOpenRouterMessages(b),
  };

  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': window.location.origin,
      'X-Title': 'BMI Estimator',
    },
    body: JSON.stringify(orBody),
  });

  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try {
      const j = (await response.json()) as { error?: { message?: string } };
      message = j?.error?.message ?? message;
    } catch { /* ignore */ }
    throw createApiError(response.status, `OpenRouter: ${message}`);
  }

  const orResponse = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };

  const text = orResponse.choices?.[0]?.message?.content ?? '';
  return { content: [{ type: 'text', text }] };
}

// ─── Public entry point ───────────────────────────────────────────────────────

export async function callClaude(body: object): Promise<object> {
  const store  = useProviderStore.getState();
  const apiKey = store.resolvedKey();
  const model  = store.resolvedModel();

  if (!apiKey) {
    throw createApiError(
      401,
      'Service not configured. Please check settings.',
      'MISSING_API_KEY',
    );
  }

  const enrichedBody = { ...(body as object), model };

  if (store.provider === 'openrouter') {
    return callOpenRouter(enrichedBody, apiKey, model);
  }
  return callAnthropic(enrichedBody, apiKey);
}
