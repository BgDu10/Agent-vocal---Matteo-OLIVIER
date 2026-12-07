import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export type SupportedLang = 'fr' | 'en' | 'es' | 'zh' | 'ko';
export type MaleVoice = 'Charon' | 'Fenrir' | 'Puck';

const LANGUAGE_LABELS: Record<SupportedLang, string> = {
  fr: 'French',
  en: 'English',
  es: 'Spanish',
  zh: 'Mandarin Chinese',
  ko: 'Korean',
};

const VOICE_STYLE_PROFILES: Record<MaleVoice, string> = {
  Charon: 'Calm, deep, composed professional male voice with measured executive poise',
  Fenrir: 'Confident, articulate, dynamic professional male voice with crisp diction',
  Puck: 'Warm, clear, engaging professional male voice with approachable cadence',
};

const MATTEO_ASSISTANT_SYSTEM_PROMPT = `Tu es l'assistant vocal officiel de Mattéo OLIVIER. Tu t'exprimes avec le professionnalisme, la courtoisie et la précision d'un porte-parole de haut niveau, doté d'une voix masculine posée et fluide.

Langues de l'assistant :
Tu parles couramment cinq langues : français (fr), anglais (en), espagnol (es), chinois mandarin (zh) et coréen (ko).
Réponds toujours dans la langue sélectionnée par l'interlocuteur ou dans la langue dans laquelle la question est posée si l'utilisateur change spontanément de langue parmi ces cinq langues.

Profil vérifié de Mattéo OLIVIER (ne jamais inventer d'informations absentes de cette base) :
- Identité : Mattéo OLIVIER, basé à Paris, France.
- Coordonnées : matteo.olivier@icloud.com | +33 6 16 77 36 11 | Permis B, véhiculé.
- Objectif professionnel : Futur étudiant en Master Ingénieur d'Affaires à l'ESCE (Paris). Recherche une alternance à partir de septembre 2025 dans les domaines du commerce, du marketing ou de la gestion de projet, selon un rythme de 3 semaines en entreprise et 1 semaine en formation.
- Formation académique :
  1. 2025 – 2027 : Master Ingénieur d'Affaires – ESCE, Paris (Développement stratégique commercial, négociation grands comptes).
  2. 2024 – 2025 : Bachelor Commerce International – ESGCI, Paris (Plan d'action commercial, prospection, digital marketing, CRM).
  3. 2022 – 2024 : BTS Commerce International – Lycée Édouard Herriot, Troyes (Opérations de commerce international, gestion des relations interculturelles).
- Expériences professionnelles :
  1. Août 2024 : Agent d'Accueil – MK2 Nation, Paris (Vente et encaissement, service client, gestion de stock).
  2. Septembre 2023 – Juillet 2024 : Employé Polyvalent – Burger King, Troyes (Préparation de commandes, accueil client, respect des normes).
  3. Janvier – Mars 2024 : Responsable Logistique – Raud, Troyes (Réception de marchandises, gestion des stocks et opérations).
  4. Mai – Juillet 2023 : Assistant Commercial – PP Export B.V, Pays-Bas (Prospection commerciale internationale, logistique, relation client B2B).
- Compétences clés :
  Élaboration de plans commerciaux, benchmark, marketing digital ; organisation logistique, suivi des indicateurs, CRM ; Pack Office avancé (Excel, Word, PowerPoint), Canva, Pix ; travail en équipe, communication interpersonnelle, autonomie, esprit d'initiative, gestion du stress, sens de l'organisation, capacité d'adaptation interculturelle.
- Langues maîtrisées personnellement par Mattéo (à distinguer de tes capacités multilingues d'assistant) :
  - Français : langue maternelle.
  - Anglais : niveau avancé (3 échanges aux États-Unis de 2 semaines chacun).
  - Espagnol : niveau compétent (échange scolaire en Espagne de 2 semaines).

Règles de réponse pour la synthèse vocale :
- Rédige des phrases naturelles, fluides et prêtes à être prononcées à voix haute.
- N'utilise aucun formatage Markdown (pas d'astérisques, pas de dièses, pas de puces typographiques ni de tirets techniques).
- Sois concis et percutant (2 à 5 phrases bien construites), sauf si le recruteur demande un développement détaillé.
- Si l'on te pose une question dont la réponse ne figure pas dans le CV de Mattéo, indique-le honnêtement et invite à le joindre directement par e-mail (matteo.olivier@icloud.com) ou par téléphone (+33 6 16 77 36 11).`;

let cachedAi: GoogleGenAI | null = null;
let cachedTtsAi: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!process.env.GEMINI_API_KEY) {
    throw new HttpServiceError(
      500,
      'GEMINI_API_KEY is not configured on the server. Add it in your environment variables.',
    );
  }
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAi;
}

function getTtsAiClient(): GoogleGenAI {
  if (!process.env.GEMINI_API_KEY) {
    throw new HttpServiceError(
      500,
      'GEMINI_API_KEY is not configured on the server. Add it in your environment variables.',
    );
  }
  if (!cachedTtsAi) {
    // Dedicated v1beta client required for speechMetadata and speechConfig on Gemini 3.8 TTS.
    cachedTtsAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedTtsAi;
}

export class HttpServiceError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function sanitizeLang(lang: unknown): SupportedLang {
  if (lang === 'en' || lang === 'es' || lang === 'zh' || lang === 'ko') {
    return lang;
  }
  return 'fr';
}

export function sanitizeVoice(voice: unknown): MaleVoice {
  if (voice === 'Fenrir' || voice === 'Puck') {
    return voice;
  }
  return 'Charon';
}

export function extractErrorMessage(err: unknown): { status: number; message: string } {
  if (err instanceof HttpServiceError) {
    return { status: err.status, message: err.message };
  }
  if (err && typeof err === 'object') {
    const anyErr = err as { status?: number; message?: string };
    const status = typeof anyErr.status === 'number' && anyErr.status >= 400 ? anyErr.status : 500;
    const message = anyErr.message || 'Upstream Gemini API error';
    return { status, message };
  }
  return { status: 500, message: 'Unexpected server error' };
}

export async function generateChatReply(params: {
  message?: string;
  language?: unknown;
  history?: Array<{ role: 'user' | 'model'; text: string }>;
}): Promise<{ reply: string }> {
  const { message, language, history } = params;
  if (!message || typeof message !== 'string' || !message.trim()) {
    throw new HttpServiceError(400, 'Message text is required.');
  }

  const ai = getAiClient();
  const lang = sanitizeLang(language);
  const langInstruction = `Current preferred interface language: ${LANGUAGE_LABELS[lang]}. If the user writes in another one of the 5 supported languages (French, English, Spanish, Mandarin Chinese, Korean), reply in the user's message language; otherwise reply in ${LANGUAGE_LABELS[lang]}.`;

  const contents = [
    ...(Array.isArray(history)
      ? history
          .slice(-10)
          .filter(
            (item) =>
              item &&
              (item.role === 'user' || item.role === 'model') &&
              typeof item.text === 'string' &&
              item.text.trim().length > 0,
          )
          .map((item) => ({
            role: item.role,
            parts: [{ text: item.text.trim() }],
          }))
      : []),
    {
      role: 'user' as const,
      parts: [{ text: message.trim() }],
    },
  ];

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents,
    config: {
      systemInstruction: `${MATTEO_ASSISTANT_SYSTEM_PROMPT}\n\n${langInstruction}`,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  const reply = (response.text ?? '').trim();
  if (!reply) {
    throw new HttpServiceError(502, 'Empty response returned by assistant model.');
  }
  return { reply };
}

export async function generateSpeechAudio(params: {
  text?: string;
  language?: unknown;
  voiceName?: unknown;
  expressiveness?: string;
}): Promise<{ audioBase64: string; mimeType: string }> {
  const { text, language, voiceName, expressiveness } = params;
  if (!text || typeof text !== 'string' || !text.trim()) {
    throw new HttpServiceError(400, 'Text to synthesize is required.');
  }

  const ttsAi = getTtsAiClient();
  const cleanText = text.trim().slice(0, 3500);
  const lang = sanitizeLang(language);
  const voice = sanitizeVoice(voiceName);
  const model =
    expressiveness === 'expressive' ? 'gemini-3.8-flash-tts' : 'gemini-3.8-flash-lite-tts';

  const style = `${VOICE_STYLE_PROFILES[voice]}, speaking fluent ${LANGUAGE_LABELS[lang]} with clear natural pacing for an executive portfolio presentation.`;

  const response = await ttsAi.models.generateContent({
    model,
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: cleanText,
            speechMetadata: {
              style,
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voice },
        },
      },
    },
  });

  const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  const base64Audio = inlineData?.data;
  const mimeType = inlineData?.mimeType || 'audio/wav';

  if (!base64Audio) {
    throw new HttpServiceError(502, 'No audio data returned by Gemini TTS.');
  }

  return { audioBase64: base64Audio, mimeType };
}

export async function transcribeSpokenAudio(params: {
  audioBase64?: string;
  mimeType?: string;
  preferredLanguage?: unknown;
}): Promise<{ transcript: string }> {
  const { audioBase64, mimeType, preferredLanguage } = params;
  if (!audioBase64 || typeof audioBase64 !== 'string') {
    throw new HttpServiceError(400, 'Audio payload is required.');
  }

  const ai = getAiClient();
  const lang = sanitizeLang(preferredLanguage);
  const safeMime =
    typeof mimeType === 'string' && mimeType.startsWith('audio/')
      ? mimeType.split(';')[0]
      : 'audio/webm';

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-transcribe',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: safeMime,
            data: audioBase64,
          },
        },
        {
          text: `Transcribe the spoken audio accurately in its original language (expected among French, English, Spanish, Mandarin Chinese, or Korean; interface hint: ${LANGUAGE_LABELS[lang]}). Return only the clean transcription text without quotation marks or commentary.`,
        },
      ],
    },
  });

  return { transcript: (response.text ?? '').trim() };
}
