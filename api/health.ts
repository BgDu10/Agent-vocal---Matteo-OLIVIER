import type { ServerResponse } from 'http';
import { sendJson, type VercelLikeRequest } from './_utils';

export default function handler(_req: VercelLikeRequest, res: ServerResponse): void {
  sendJson(res, 200, { ok: true });
}
