import { GoogleGenAI, Type } from '@google/genai';
import {
  parseNavigationToolCall,
  TEACHER_LANGUAGE_AND_NAV_PROMPT,
  TEACHER_NAVIGATION_TOOLS,
  type TeacherNavigationAction,
} from './navigationTools.ts';

const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add GEMINI_API_KEY to your .env file (for local runs) or Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function stripDataUrlPrefix(base64OrDataUrl: string): { mimeType: string; data: string } {
  const match = /^data:([^;]+);base64,(.+)$/.exec(base64OrDataUrl);
  if (match) {
    return { mimeType: match[1], data: match[2] };
  }
  return { mimeType: 'image/jpeg', data: base64OrDataUrl };
}

export async function analyzeTextbookStructure(params: {
  fileName: string;
  totalPages: number;
  outlineText: string;
  samplePages: Array<{ pageNumber: number; text: string; imageBase64?: string }>;
}) {
  const ai = getAiClient();

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

  const textSummary = params.samplePages
    .map(
      (p) =>
        `--- Page ${p.pageNumber} ---\n${p.text ? p.text.slice(0, 2200) : '[No embedded text — inspect page image if provided]'}`
    )
    .join('\n\n');

  parts.push({
    text: [
      `You are an expert mathematics curriculum designer analyzing the textbook PDF "${params.fileName}" (${params.totalPages} total pages).`,
      `Build a clean, accurate, structured interactive study syllabus strictly grounded in the textbook content provided below.`,
      `Rules:`,
      `- Extract real chapter titles and realistic page ranges (within 1 to ${params.totalPages}).`,
      `- Provide 4 to 8 chapters (or fewer if the PDF is short, minimum 1).`,
      `- For each chapter, include 2 to 4 concise key concepts with clean LaTeX formulas (without surrounding $ signs in the formula field) and 1 progressive worked example (3 to 4 clear steps).`,
      `- Map each chapter to the closest interactive Math Lab module from: "linear", "quadratic", "circle", "sequences".`,
      `- Use plain, clear pedagogical prose. Keep mathematical notation valid LaTeX.`,
      params.outlineText ? `\nPDF Bookmark Outline:\n${params.outlineText.slice(0, 4000)}` : '',
      `\nExtracted Sample Pages:\n${textSummary.slice(0, 24000)}`,
    ]
      .filter(Boolean)
      .join('\n'),
  });

  // Attach up to 4 rendered page snapshots (cover, TOC, early chapter pages) for scanned/equation-heavy PDFs
  let attachedImages = 0;
  for (const page of params.samplePages) {
    if (page.imageBase64 && attachedImages < 4) {
      const { mimeType, data } = stripDataUrlPrefix(page.imageBase64);
      parts.push({
        inlineData: { mimeType, data },
      });
      attachedImages++;
    }
  }

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: { parts },
    config: {
      systemInstruction:
        'You transform uploaded mathematics PDF textbooks into structured, mathematically rigorous study curricula. Always return valid JSON matching the schema.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'Full textbook title' },
          subtitle: { type: Type.STRING, description: 'Concise subject level or edition subtitle' },
          chapters: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                number: { type: Type.STRING, description: 'Two-digit editorial number like 01, 02' },
                title: { type: Type.STRING },
                startPage: { type: Type.INTEGER },
                endPage: { type: Type.INTEGER },
                summary: { type: Type.STRING, description: '2-sentence overview of the chapter' },
                recommendedLab: {
                  type: Type.STRING,
                  description: 'One of: linear, quadratic, circle, sequences',
                },
                concepts: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      explanation: { type: Type.STRING },
                      formula: { type: Type.STRING, description: 'Pure LaTeX formula without $ delimiters' },
                    },
                    required: ['id', 'title', 'explanation', 'formula'],
                  },
                },
                workedExample: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    problem: { type: Type.STRING, description: 'Problem statement, may use $...$ inline LaTeX' },
                    steps: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          label: { type: Type.STRING },
                          math: { type: Type.STRING, description: 'Pure LaTeX equation for this step without $ delimiters' },
                          explanation: { type: Type.STRING },
                        },
                        required: ['label', 'math', 'explanation'],
                      },
                    },
                    finalAnswer: { type: Type.STRING, description: 'Final answer in pure LaTeX without $ delimiters' },
                  },
                  required: ['title', 'problem', 'steps', 'finalAnswer'],
                },
              },
              required: [
                'id',
                'number',
                'title',
                'startPage',
                'endPage',
                'summary',
                'recommendedLab',
                'concepts',
                'workedExample',
              ],
            },
          },
        },
        required: ['title', 'subtitle', 'chapters'],
      },
    },
  });

  const raw = (response.text ?? '{}').trim();
  return JSON.parse(raw);
}

export async function explainTextbookPage(params: {
  bookTitle: string;
  pageNumber: number;
  pageText: string;
  imageBase64?: string;
}) {
  const ai = getAiClient();

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
    {
      text: [
        `Analyze Page ${params.pageNumber} of the mathematics textbook "${params.bookTitle}".`,
        `Read both the page image (if attached) and extracted text carefully, including every equation, diagram, theorem, or exercise shown on this exact page.`,
        `Produce a clear, structured study breakdown for a student currently looking at this page.`,
        `Use pure LaTeX (without outer $ delimiters) in formula/math fields, and standard inline $...$ LaTeX inside prose explanations where helpful.`,
        params.pageText ? `\nExtracted text from page ${params.pageNumber}:\n${params.pageText.slice(0, 6000)}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    },
  ];

  if (params.imageBase64) {
    const { mimeType, data } = stripDataUrlPrefix(params.imageBase64);
    parts.push({ inlineData: { mimeType, data } });
  }

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: { parts },
    config: {
      systemInstruction:
        'Anda ialah Guru Matematik Digital KSSM Tingkatan 1 yang mesra dan tepat. Huraikan halaman buku teks matematik dalam Bahasa Melayu yang jelas dengan rumus LaTeX yang sah.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          pageTitle: { type: Type.STRING },
          summary: { type: Type.STRING },
          concepts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                explanation: { type: Type.STRING },
                formula: { type: Type.STRING },
              },
              required: ['title', 'explanation', 'formula'],
            },
          },
          workedExample: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              problem: { type: Type.STRING },
              steps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    math: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: ['label', 'math', 'explanation'],
                },
              },
              finalAnswer: { type: Type.STRING },
            },
            required: ['title', 'problem', 'steps', 'finalAnswer'],
          },
          studyTip: { type: Type.STRING },
        },
        required: ['pageTitle', 'summary', 'concepts', 'workedExample', 'studyTip'],
      },
    },
  });

  const raw = (response.text ?? '{}').trim();
  return JSON.parse(raw);
}

export async function generatePracticeQuiz(params: {
  bookTitle: string;
  chapterTitle: string;
  chapterId: string;
  contextText: string;
  imageBase64?: string;
  difficulty: 'foundational' | 'standard' | 'challenge';
  count: number;
}) {
  const ai = getAiClient();
  const safeCount = Math.min(Math.max(params.count || 4, 2), 8);

  const levelMap = {
    foundational: 'Asas (Tahap 1)',
    standard: 'Sederhana (Tahap 2)',
    challenge: 'KBAT / Cabaran (Tahap 3)',
  };

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
    {
      text: [
        `Bina ${safeCount} soalan latihan aneka pilihan Matematik Tingkatan 1 (KSSM) aras ${levelMap[params.difficulty]} untuk topik "${params.chapterTitle}" daripada "${params.bookTitle}".`,
        `Tulis semua soalan, petunjuk (hint), dan langkah penyelesaian dalam Bahasa Melayu yang jelas.`,
        `Semak pengiraan dua kali supaya pilihan jawapan betul (correctIndex 0..3) adalah 100% tepat secara matematik.`,
        `Gunakan LaTeX sebaris $...$ untuk ungkapan matematik.`,
        params.contextText ? `\nRujukan buku teks:\n${params.contextText.slice(0, 8000)}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    },
  ];

  if (params.imageBase64) {
    const { mimeType, data } = stripDataUrlPrefix(params.imageBase64);
    parts.push({ inlineData: { mimeType, data } });
  }

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: { parts },
    config: {
      systemInstruction:
        'Anda menggubal soalan latihan Matematik Tingkatan 1 (KSSM) dalam Bahasa Melayu yang jitu dengan jawapan disahkan, petunjuk ringkas, dan penyelesaian langkah demi langkah.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            prompt: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Exactly 4 distinct answer choices',
            },
            correctIndex: { type: Type.INTEGER, description: '0-based index of the single correct option' },
            hint: { type: Type.STRING },
            solution: { type: Type.STRING, description: 'Clear step-by-step mathematical explanation' },
            topic: { type: Type.STRING },
          },
          required: ['id', 'prompt', 'options', 'correctIndex', 'hint', 'solution', 'topic'],
        },
      },
    },
  });

  const raw = (response.text ?? '[]').trim();
  const questions = JSON.parse(raw);
  return Array.isArray(questions)
    ? questions.map((q: Record<string, unknown>, idx: number) => ({
        ...q,
        id: `${params.chapterId}-q-${Date.now()}-${idx}`,
        chapterId: params.chapterId,
        difficulty: params.difficulty,
      }))
    : [];
}

export async function generateFlashcards(params: {
  bookTitle: string;
  chapterTitle: string;
  chapterId: string;
  contextText: string;
  imageBase64?: string;
  count: number;
}) {
  const ai = getAiClient();
  const safeCount = Math.min(Math.max(params.count || 6, 3), 10);

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
    {
      text: [
        `Create ${safeCount} high-yield mathematics study flashcards for "${params.chapterTitle}" from "${params.bookTitle}".`,
        `Focus on core definitions, theorems, formulas, and quick problem-solving patterns.`,
        `Put pure LaTeX (no outer $ delimiters) in frontFormula and backFormula when a formula applies, or empty string "" if none.`,
        params.contextText ? `\nTextbook reference content:\n${params.contextText.slice(0, 8000)}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    },
  ];

  if (params.imageBase64) {
    const { mimeType, data } = stripDataUrlPrefix(params.imageBase64);
    parts.push({ inlineData: { mimeType, data } });
  }

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: { parts },
    config: {
      systemInstruction:
        'You create concise, accurate mathematics study flashcards with clear prompts on the front and precise formulas and derivations on the back.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            front: { type: Type.STRING },
            frontFormula: { type: Type.STRING },
            back: { type: Type.STRING },
            backFormula: { type: Type.STRING },
            topic: { type: Type.STRING },
          },
          required: ['front', 'frontFormula', 'back', 'backFormula', 'topic'],
        },
      },
    },
  });

  const raw = (response.text ?? '[]').trim();
  const cards = JSON.parse(raw);
  return Array.isArray(cards)
    ? cards.map((c: Record<string, unknown>, idx: number) => ({
        ...c,
        id: `${params.chapterId}-fc-${Date.now()}-${idx}`,
        chapterId: params.chapterId,
      }))
    : [];
}

export async function askMathTutor(params: {
  bookTitle: string;
  chapterTitle: string;
  pageNumber?: number;
  pageText?: string;
  imageBase64?: string;
  question: string;
  mode: 'socratic' | 'full-solution';
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
}) {
  const ai = getAiClient();

  const historyText = params.history
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.content}`)
    .join('\n');

  const modeDirective =
    params.mode === 'socratic'
      ? 'Gunakan gaya bimbingan Sokratik: beri petunjuk konsep yang jelas, tunjukkan langkah pertama, dan akhiri dengan satu soalan panduan supaya murid cuba melengkapkannya.'
      : 'Berikan langkah penyelesaian matematik yang lengkap, teratur dan mudah difahami sehingga jawapan akhir yang disahkan.';

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
    {
      text: [
        `Buku Teks: "${params.bookTitle}"`,
        `Bab Aktif: "${params.chapterTitle}"`,
        params.pageNumber ? `Halaman Semasa: ${params.pageNumber}` : '',
        params.pageText ? `Kandungan Halaman:\n${params.pageText.slice(0, 5000)}` : '',
        historyText ? `\nPerbualan Terkini:\n${historyText}` : '',
        `\nSoalan Murid:\n${params.question}`,
      ]
        .filter(Boolean)
        .join('\n'),
    },
  ];

  if (params.imageBase64) {
    const { mimeType, data } = stripDataUrlPrefix(params.imageBase64);
    parts.push({ inlineData: { mimeType, data } });
  }

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: { parts },
    config: {
      systemInstruction: [
        'Anda ialah Guru Matematik Digital yang mesra dan pakar dalam Matematik Tingkatan 1 (KSSM Malaysia).',
        'STRICT LANGUAGE RULE: Respond ONLY in Bahasa Melayu (Malay) or English, matching the language used by the student. Never use any other language.',
        modeDirective,
        'Formatkan semua ungkapan matematik menggunakan $...$ untuk sebaris dan $$...$$ untuk persamaan paparan. Pastikan perenggan ringkas dan tersusun.',
      ].join(' '),
    },
  });

  return {
    answer: (response.text ?? '').trim(),
  };
}

export type ChatPersona = 'guru-kssm' | 'jurulatih-pantas' | 'rakan-sokratik';

export async function runMultiTurnChat(params: {
  persona: ChatPersona;
  chapterTitle: string;
  chapterContext?: string;
  history: Array<{ role: 'user' | 'model'; text: string }>;
  message: string;
}) {
  const ai = getAiClient();

  const personaConfig: Record<
    ChatPersona,
    { model: string; instruction: string }
  > = {
    'guru-kssm': {
      model: 'gemini-4-hydrogen',
      instruction: [
        'You are Guru Matematik Digital for Form 1 Mathematics (Matematik Tingkatan 1 KSSM Malaysia).',
        'Explain concepts and step-by-step solutions clearly, warmly, and accurately following the KSSM syllabus.',
        'Format math expressions with LaTeX $...$ for inline and $$...$$ for display equations.',
      ].join(' '),
    },
    'jurulatih-pantas': {
      model: 'gemini-3.1-flash-lite',
      instruction: [
        'You are Jurulatih Pantas (Fast Coach) for Form 1 Mathematics (KSSM Malaysia).',
        'Give concise, fast, accurate answers (key formulas, quick tips, or answer checks).',
        'Use LaTeX $...$ for math expressions.',
      ].join(' '),
    },
    'rakan-sokratik': {
      model: 'gemini-4-hydrogen',
      instruction: [
        'You are Rakan Belajar Sokratik (Socratic Study Buddy) for Form 1 Mathematics (KSSM Malaysia).',
        'Do not give the final answer immediately; guide the student with small hints, encouragement, and one clear guiding question.',
        'Use LaTeX $...$ for math expressions.',
      ].join(' '),
    },
  };

  const selected = personaConfig[params.persona] ?? personaConfig['guru-kssm'];
  const fullSystemInstruction = [
    selected.instruction,
    TEACHER_LANGUAGE_AND_NAV_PROMPT,
    `Current active lesson: ${params.chapterTitle}.`,
    params.chapterContext ? `Active chapter summary: ${params.chapterContext.slice(0, 1500)}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const formattedHistory = params.history
    .slice(-16)
    .filter((turn) => turn.text && turn.text.trim().length > 0)
    .map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text }],
    }));

  const chat = ai.chats.create({
    model: selected.model,
    history: formattedHistory,
    config: {
      systemInstruction: fullSystemInstruction,
      tools: [{ functionDeclarations: TEACHER_NAVIGATION_TOOLS }],
    },
  });

  let response = await chat.sendMessage({
    message: params.message,
  });

  const navigationActions: TeacherNavigationAction[] = [];
  const calls = response.functionCalls ?? [];

  if (calls.length > 0) {
    const responseParts: Array<{
      functionResponse: {
        id?: string;
        name: string;
        response: Record<string, unknown>;
      };
    }> = [];

    for (const call of calls) {
      if (!call.name) continue;
      const parsed = parseNavigationToolCall(
        call.name,
        call.args as Record<string, unknown> | undefined
      );
      if (parsed) {
        navigationActions.push(parsed.action);
        responseParts.push({
          functionResponse: {
            id: call.id,
            name: call.name,
            response: parsed.toolResponse,
          },
        });
      } else {
        responseParts.push({
          functionResponse: {
            id: call.id,
            name: call.name,
            response: { ok: false, error: 'Invalid lesson, section, or whiteboard target.' },
          },
        });
      }
    }

    if (responseParts.length > 0) {
      response = await chat.sendMessage({
        message: responseParts,
      });
    }
  }

  const lastAction = navigationActions[navigationActions.length - 1];
  const replyText =
    (response.text ?? '').trim() ||
    (lastAction ? `Baik, saya telah memaparkan **${lastAction.label}** untuk anda.` : '');

  return {
    reply: replyText,
    modelUsed: selected.model,
    action: lastAction,
    actions: navigationActions,
  };
}

