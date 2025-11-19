
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { UserData, FitnessPlan } from "../types";

const getAI = () => {
  // In Vite, we use import.meta.env or the polyfilled process.env
  // We configured vite.config.ts to expose process.env.API_KEY, so this adheres to the guidelines.
  // Access process via globalThis to avoid "Cannot find name 'process'" TypeScript errors,
  // and fall back to Vite's import.meta.env.VITE_API_KEY if available.
  const apiKey =
    ((globalThis as any).process?.env?.API_KEY as string | undefined) ??
    ((import.meta as any).env?.VITE_API_KEY as string | undefined);

  if (!apiKey) {
    console.error("API Key not found");
    throw new Error("API Key is missing. Please set API_KEY (or VITE_API_KEY) in your .env file.");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateFitnessPlan = async (userData: UserData): Promise<FitnessPlan> => {
  const ai = getAI();
  
  const systemInstruction = `
    You are an elite Personal Trainer and Nutritionist (PhD level). 
    Your goal is to create a highly specific, strictly structured fitness and diet plan based on the user's stats.
    Maintain a motivating, professional, and energetic tone in the motivation section.
    Ensure the workout plan is realistic for their location (${userData.location}) and fitness level.
    Ensure the diet plan respects their dietary preferences: ${userData.dietary.join(', ') || 'None'}.
    
    IMPORTANT: The dietPlan array can contain 1 day (to be repeated) or 7 days.
    The workoutPlan should contain 3-6 days depending on their level.
    
    Return raw JSON only. Do not include markdown backticks.
  `;

  const prompt = `
    User Profile:
    Name: ${userData.name}
    Age: ${userData.age}, Gender: ${userData.gender}
    Height: ${userData.height}cm, Weight: ${userData.weight}kg
    Goal: ${userData.goal}
    Level: ${userData.level}
    Injuries/Limitations: ${userData.injuries || 'None'}
    Preferences: ${userData.dietary.join(', ')}

    Generate a complete fitness plan in JSON format.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            workoutPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  focus: { type: Type.STRING },
                  exercises: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        sets: { type: Type.STRING },
                        reps: { type: Type.STRING },
                        rest: { type: Type.STRING },
                        notes: { type: Type.STRING },
                      },
                      required: ["name", "sets", "reps", "notes"]
                    }
                  }
                },
                required: ["day", "focus", "exercises"]
              }
            },
            dietPlan: {
              type: Type.ARRAY,
              description: "A 1-day or 7-day meal plan",
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  meals: {
                    type: Type.OBJECT,
                    properties: {
                      breakfast: { 
                        type: Type.OBJECT,
                        properties: {
                           name: { type: Type.STRING },
                           description: { type: Type.STRING },
                           calories: { type: Type.NUMBER },
                           protein: { type: Type.NUMBER },
                           carbs: { type: Type.NUMBER },
                           fats: { type: Type.NUMBER }
                        }
                      },
                      lunch: { 
                         type: Type.OBJECT,
                         properties: {
                           name: { type: Type.STRING },
                           description: { type: Type.STRING },
                           calories: { type: Type.NUMBER },
                           protein: { type: Type.NUMBER },
                           carbs: { type: Type.NUMBER },
                           fats: { type: Type.NUMBER }
                        }
                      },
                      dinner: { 
                         type: Type.OBJECT,
                         properties: {
                           name: { type: Type.STRING },
                           description: { type: Type.STRING },
                           calories: { type: Type.NUMBER },
                           protein: { type: Type.NUMBER },
                           carbs: { type: Type.NUMBER },
                           fats: { type: Type.NUMBER }
                        }
                      },
                      snack: { 
                         type: Type.OBJECT,
                         properties: {
                           name: { type: Type.STRING },
                           description: { type: Type.STRING },
                           calories: { type: Type.NUMBER },
                           protein: { type: Type.NUMBER },
                           carbs: { type: Type.NUMBER },
                           fats: { type: Type.NUMBER }
                        }
                      }
                    },
                    required: ["breakfast", "lunch", "dinner", "snack"]
                  }
                },
                required: ["day", "meals"]
              }
            },
            motivation: { type: Type.STRING },
            tips: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["workoutPlan", "dietPlan", "motivation", "tips"]
        }
      }
    });

    if (response.text) {
      let cleanText = response.text.trim();
      if (cleanText.startsWith('```json')) {
        cleanText = cleanText.replace(/^```json/, '').replace(/```$/, '');
      } else if (cleanText.startsWith('```')) {
        cleanText = cleanText.replace(/^```/, '').replace(/```$/, '');
      }
      return JSON.parse(cleanText) as FitnessPlan;
    }
    throw new Error("Empty response from AI");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate plan structure. Please try again.");
  }
};

export const generateVisual = async (prompt: string): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: `Professional fitness photography, cinematic lighting, 8k resolution. ${prompt}. Clean, modern aesthetic. High contrast, sharp focus.`,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/jpeg',
        aspectRatio: '16:9',
      },
    });

    const base64ImageBytes = response.generatedImages?.[0]?.image?.imageBytes;
    if (base64ImageBytes) {
      return `data:image/jpeg;base64,${base64ImageBytes}`;
    }
    throw new Error("No image data returned");
  } catch (e) {
    console.warn("Imagen failed, using fallback", e);
    const fallbackResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `Create a high quality, realistic image of: ${prompt}. Fitness context.` }]
      },
      config: {
        responseModalities: [Modality.IMAGE]
      }
    });
    
    const part = fallbackResponse.candidates?.[0]?.content?.parts?.[0];
    if (part?.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
    throw new Error("Image generation failed");
  }
};

export const generateSpeech = async (text: string): Promise<ArrayBuffer> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Fenrir' }, 
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (base64Audio) {
    const binaryString = atob(base64Audio);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  }
  throw new Error("Audio generation failed");
};

export const generateMotivation = async (): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: "Give me a short, punchy, high-energy gym motivation quote. Maximum 15 words. No quotes around the text.",
  });
  return response.text || "Discipline is the bridge between goals and accomplishment.";
};
