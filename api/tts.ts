import type { ServerResponse } from 'http';
import { extractErrorMessage, generateSpeechAudio } from '../lib/geminiService';
import { readJsonBody, sendJson, type VercelLikeRequest } from './_utils';

export default async function handler(
  req: VercelLikeRequest,
  res: ServerResponse,
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  try {
    const body = await readJsonBody<{
      text?: string;
      language?: unknown;
      voiceName?: unknown;
      expressiveness?: string;
    }>(req);
    const result = await generateSpeechAudio(body);
    sendJson(res, 200, result);
  } catch (err) {
    const { status, message } = extractErrorMessage(err);
    sendJson(res, status, { error: message });
  }
}
