
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { CustomZone } from "../types";

export const analyzeImage = async (
  base64Image: string, 
  zone: CustomZone,
  modelName: string, 
  overrideApiKey?: string
): Promise<Record<string, number | null>> => {
  const apiKey = overrideApiKey || process.env.API_KEY;
  
  if (!apiKey) {
    throw new Error("API Key is missing. Please configure it in Settings.");
  }

  const ai = new GoogleGenAI({ apiKey });

  // Build dynamic schema based on the fields defined for this specific zone
  const schemaProperties: Record<string, Schema> = {};
  const requiredFields: string[] = [];

  zone.fields.forEach(field => {
    schemaProperties[field.key] = { 
      type: Type.NUMBER,
      description: `Extract the numeric value for ${field.label}`
    };
    requiredFields.push(field.key);
  });

  const dynamicSchema: Schema = {
    type: Type.OBJECT,
    properties: schemaProperties,
    required: requiredFields,
  };

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image,
            },
          },
          {
            text: "Extract the data from the image as requested in the system instructions.",
          },
        ],
      },
      config: {
        systemInstruction: zone.prompt,
        responseMimeType: "application/json",
        responseSchema: dynamicSchema,
        temperature: 0.1, 
      },
    });

    const text = response.text;
    if (!text) throw new Error("No data returned from AI");

    const parsed = JSON.parse(text);
    return parsed;

  } catch (error) {
    console.error(`Gemini Vision Error (${zone.label}):`, error);
    throw error;
  }
};
