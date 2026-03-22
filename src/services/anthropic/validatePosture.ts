import { callClaude } from './anthropicClient';
import { ANTHROPIC_MODEL, MAX_TOKENS } from '../../constants/api.constants';
import type { ValidationResult } from '../../types/capture.types';
import { createApiError } from '../../utils/errorMessages';

function isValidationResult(obj: unknown): obj is ValidationResult {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'valid' in obj &&
    typeof (obj as Record<string, unknown>).valid === 'boolean' &&
    'reason' in obj &&
    typeof (obj as Record<string, unknown>).reason === 'string'
  );
}

export async function validatePosture(
  imageBase64: string,
  mode: 'front' | 'side',
): Promise<ValidationResult> {
  const userText =
    mode === 'front'
      ? 'This is a front-facing upper-body image (shoulders to hips). Assess image quality only.'
      : 'This is a side-profile upper-body image (shoulders to hips). Assess image quality only.';

  const body = {
    model: ANTHROPIC_MODEL,
    max_tokens: MAX_TOKENS,
    system:
      'You are a clinical imaging validator. Check image quality only. ' +
      "Assess blur, poor lighting, occlusion, and whether a person's " +
      'upper body (shoulders to hips) is clearly visible. ' +
      'Reply ONLY with minified JSON: {"valid":boolean,"reason":string}',
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: 'image/jpeg',
              data: imageBase64,
            },
          },
          { type: 'text', text: userText },
        ],
      },
    ],
  };

  const response = await callClaude(body);
  const content = (response as { content?: { type: string; text?: string }[] }).content;
  const textBlock = content?.find((b) => b.type === 'text');
  const raw = textBlock?.text?.trim() ?? '';

  let parsed: unknown;
  try {
    const cleaned = raw.replace(/```json|```/g, '').trim();
    parsed = JSON.parse(cleaned);
  } catch {
    throw createApiError(500, `Failed to parse validation response: ${raw}`);
  }

  if (!isValidationResult(parsed)) {
    throw createApiError(500, 'Validation response has unexpected shape');
  }

  return parsed;
}
