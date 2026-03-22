import { callClaude } from './anthropicClient';
import { ANTHROPIC_MODEL, MAX_TOKENS } from '../../constants/api.constants';
import type { BmiResult } from '../../types/bmi.types';
import { createApiError } from '../../utils/errorMessages';

function isBmiResult(obj: unknown): obj is BmiResult {
  if (typeof obj !== 'object' || obj === null) return false;
  const o = obj as Record<string, unknown>;
  return (
    typeof o.bmi === 'number' &&
    typeof o.category === 'string' &&
    typeof o.confidence === 'string' &&
    typeof o.visualCues === 'string' &&
    typeof o.healthNote === 'string'
  );
}

export async function estimateBmi(
  frontImageBase64: string,
  sideImageBase64: string,
): Promise<BmiResult> {
  const body = {
    model: ANTHROPIC_MODEL,
    max_tokens: MAX_TOKENS,
    system:
      'You are a clinical body composition AI. You will receive exactly ' +
      'two upper-body images: one front-facing and one side-profile, ' +
      'each framed from shoulders to hips. Estimate BMI from visible ' +
      'body proportions — waist width, torso depth, shoulder-to-hip ' +
      'ratio, and abdominal silhouette. Do NOT ask for height or weight. ' +
      'Reply ONLY with minified JSON: ' +
      '{"bmi":number,"category":string,"confidence":string,' +
      '"visualCues":string,"healthNote":string}',
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: 'image/jpeg',
              data: frontImageBase64,
            },
          },
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: 'image/jpeg',
              data: sideImageBase64,
            },
          },
          {
            type: 'text',
            text: 'Estimate BMI from these front and side upper-body images (shoulders to hips). Use waist width, torso depth, and shoulder-to-hip ratio as your primary visual signals.',
          },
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
    throw createApiError(500, `Failed to parse BMI response: ${raw}`);
  }

  if (!isBmiResult(parsed)) {
    throw createApiError(500, 'BMI response has unexpected shape or missing fields');
  }

  return parsed;
}
