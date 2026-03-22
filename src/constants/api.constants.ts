export const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
export const ANTHROPIC_MODEL = 'claude-sonnet-4-5';
export const ANTHROPIC_VERSION = '2023-06-01';

export const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
// Best vision-capable model available on OpenRouter
export const OPENROUTER_MODEL = 'anthropic/claude-sonnet-4-5';

export const MAX_TOKENS = 1024;

export type ApiProvider = 'anthropic' | 'openrouter';
