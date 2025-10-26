// DON'T DELETE THIS COMMENT
// Using blueprint: javascript_gemini
// Note that the newest Gemini model series is "gemini-2.5-flash" or "gemini-2.5-pro"

import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface GarmentAnalysis {
  type: string;
  color: string;
  pattern: string;
  formality: string;
  season?: string;
  confidence: number;
}

export async function analyzeGarmentImage(imageBase64: string): Promise<GarmentAnalysis> {
  try {
    const systemPrompt = `You are a fashion expert analyzing clothing items. 
Analyze the garment in the image and provide detailed classification.

Return JSON with this exact structure:
{
  "type": "Top" | "Bottom" | "Dress" | "Outerwear" | "Shoes" | "Accessory",
  "color": "descriptive color name",
  "pattern": "Solid" | "Striped" | "Checkered" | "Floral" | "Printed" | "Other",
  "formality": "Casual" | "Smart Casual" | "Business Casual" | "Formal" | "Athletic",
  "season": "Spring/Summer" | "Fall/Winter" | "All Season",
  "confidence": number between 0 and 1
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            type: { type: "string" },
            color: { type: "string" },
            pattern: { type: "string" },
            formality: { type: "string" },
            season: { type: "string" },
            confidence: { type: "number" },
          },
          required: ["type", "color", "pattern", "formality", "confidence"],
        },
      },
      contents: [
        {
          inlineData: {
            data: imageBase64,
            mimeType: "image/jpeg",
          },
        },
        "Analyze this clothing item and classify it according to the schema.",
      ],
    });

    const rawJson = response.text;
    if (!rawJson) {
      throw new Error("Empty response from model");
    }

    try {
      const data: GarmentAnalysis = JSON.parse(rawJson);
      return data;
    } catch (parseError) {
      console.error("Failed to parse Gemini response:", rawJson);
      throw new Error("Invalid JSON response from AI model");
    }
  } catch (error) {
    console.error("Failed to analyze garment:", error);
    throw new Error(`Failed to analyze garment: ${error}`);
  }
}

export interface OutfitSuggestion {
  title: string;
  occasion: string;
  reasoning: string;
  garmentIds: string[];
}

export async function generateOutfitSuggestions(
  garments: Array<{ id: string; type: string; color: string; pattern: string; formality: string }>,
  count: number = 3
): Promise<OutfitSuggestion[]> {
  try {
    const garmentList = garments.map(g => 
      `ID: ${g.id}, Type: ${g.type}, Color: ${g.color}, Pattern: ${g.pattern}, Formality: ${g.formality}`
    ).join('\n');

    const systemPrompt = `You are a professional stylist creating outfit combinations.
Given a list of clothing items, create ${count} complete outfit suggestions.

Rules:
1. Each outfit should have at least 2-3 items
2. Mix tops and bottoms appropriately
3. Consider color coordination and formality matching
4. Provide clear reasoning for each combination
5. Use only the garment IDs provided

Return JSON array with this structure:
[{
  "title": "catchy outfit name",
  "occasion": "Casual" | "Work" | "Formal" | "Date Night" | "Weekend" | "Athletic",
  "reasoning": "detailed explanation of why this outfit works",
  "garmentIds": ["id1", "id2", "id3"]
}]`;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "array",
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              occasion: { type: "string" },
              reasoning: { type: "string" },
              garmentIds: {
                type: "array",
                items: { type: "string" }
              }
            },
            required: ["title", "occasion", "reasoning", "garmentIds"]
          }
        }
      },
      contents: `Create ${count} outfit combinations from these items:\n\n${garmentList}`,
    });

    const rawJson = response.text;
    if (!rawJson) {
      throw new Error("Empty response from model");
    }

    try {
      const suggestions: OutfitSuggestion[] = JSON.parse(rawJson);
      return suggestions.slice(0, count);
    } catch (parseError) {
      console.error("Failed to parse Gemini response:", rawJson);
      throw new Error("Invalid JSON response from AI model");
    }
  } catch (error) {
    console.error("Failed to generate outfits:", error);
    throw new Error(`Failed to generate outfit suggestions: ${error}`);
  }
}
