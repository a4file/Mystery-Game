
import { GoogleGenAI, Type } from "@google/genai";
import { Puzzle } from "../types";
import { SYSTEM_PROMPTS } from "../constants";

export const generateAiPuzzle = async (apiKey: string): Promise<Puzzle> => {
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: '새롭고 기괴한 바다거북 수프 미스터리 문제를 하나 만들어줘.',
    config: {
      systemInstruction: SYSTEM_PROMPTS.PUZZLE_GENERATOR,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          scenario: { type: Type.STRING },
          solution: { type: Type.STRING }
        },
        required: ["title", "scenario", "solution"]
      }
    }
  });

  const data = JSON.parse(response.text || '{}');
  return {
    ...data,
    id: `ai-${Date.now()}`,
    isAiGenerated: true
  };
};

export const askGameMaster = async (apiKey: string, puzzle: Puzzle, question: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: question,
    config: {
      systemInstruction: SYSTEM_PROMPTS.GAME_MASTER(puzzle),
    }
  });

  return response.text || "답변을 가져오는 데 실패했습니다.";
};
