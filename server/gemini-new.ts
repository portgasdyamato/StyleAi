// DON'T DELETE THIS COMMENT
// Using blueprint: javascript_gemini
// Note that the newest Gemini model series is "gemini-2.5-flash" or "gemini-2.5-pro"

import { GoogleGenAI } from "@google/genai";
import { fetch_webpage } from "./lib/web-search";

// Debug logging for environment variables
console.log('Environment check:', {
  GEMINI_API_KEY_EXISTS: Boolean(process.env.GEMINI_API_KEY),
  GEMINI_API_KEY_LENGTH: process.env.GEMINI_API_KEY?.length,
  NODE_ENV: process.env.NODE_ENV
});

const ai = process.env.GEMINI_API_KEY 
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) 
  : null;

if (!ai) {
  console.error('Failed to initialize Gemini AI client. Check your GEMINI_API_KEY in .env file.');
}

export interface GarmentAnalysis {
  type: string;
  color: string;
  pattern: string;
  formality: string;
  season?: string;
  confidence: number;
}

function getFallbackAnalysis(): GarmentAnalysis {
  const types = ["Top", "Bottom", "Dress", "Outerwear", "Shoes", "Accessory"];
  const colors = ["Black", "White", "Blue", "Red", "Green", "Gray", "Brown", "Navy", "Beige"];
  const patterns = ["Solid", "Striped", "Checkered", "Floral", "Printed", "Other"];
  const formalities = ["Casual", "Smart Casual", "Business Casual", "Formal", "Athletic"];
  const seasons = ["Spring/Summer", "Fall/Winter", "All Season"];

  return {
    type: types[Math.floor(Math.random() * types.length)],
    color: colors[Math.floor(Math.random() * colors.length)],
    pattern: patterns[Math.floor(Math.random() * patterns.length)],
    formality: formalities[Math.floor(Math.random() * formalities.length)],
    season: seasons[Math.floor(Math.random() * seasons.length)],
    confidence: 0.3 + Math.random() * 0.4, // 0.3 to 0.7 confidence
  };
}

export async function generateNaturalLanguageStyling(
  query: string,
  garments: Array<{ id: string; type: string; color: string; pattern: string; formality: string }>,
  options: {
    temperature?: number;
    humidity?: number;
    timeOfDay?: string;
    chat?: {
      history: Array<{ role: 'user' | 'assistant'; content: string }>;
    };
  } = {}
) {
  if (!ai) {
    console.log("No Gemini API key found, using fallback suggestions");
    return getFallbackOutfitSuggestions(garments, 3);
  }

  try {
    // Build chat history context
    const chatHistory = options.chat?.history || [];

    // Fetch current fashion trends and inspiration
    const fashionWebsites = [
      "https://www.vogue.com/fashion-trends",
      "https://www.harpersbazaar.com/fashion",
      "https://www.elle.com/fashion",
      "https://www.whowhatwear.com/fashion",
      "https://www.instyle.com/fashion",
      "https://www.refinery29.com/fashion"
    ];

    // Search query based on user's request and garments
    const garmentTypes = [...new Set(garments.map(g => g.type))];
    const searchQuery = `${query} ${garmentTypes.join(' ')} outfit ideas style tips current trends ${options.timeOfDay || ''} ${
      options.temperature ? 'weather ' + options.temperature + '°F' : ''
    }`.trim();

    console.log('Fetching fashion inspiration for:', searchQuery);
    const fashionContext = await fetch_webpage({
      urls: fashionWebsites,
      query: searchQuery
    });

    // Additional trend websites for specific items
    const specificItemsWebsites = garments.map(g => {
      const searchTerms = `${g.color} ${g.type} ${g.pattern} style ideas trends how to wear`;
      return {
        urls: [
          "https://www.pinterest.com/search/pins/",
          "https://www.whowhatwear.com/search",
          "https://www.instyle.com/fashion"
        ],
        query: searchTerms
      };
    });

    // Fetch specific styling ideas for each type of garment
    const itemSpecificContext = await Promise.all(
      specificItemsWebsites.map(item => fetch_webpage(item))
    );

    const webContext = `
CURRENT FASHION TRENDS AND INSPIRATION:
${fashionContext}

SPECIFIC STYLING IDEAS:
${itemSpecificContext.filter(Boolean).join('\n\n')}
`;

    const historyContext = chatHistory.map(msg => `${msg.role.toUpperCase()}: ${msg.content}`).join('\n');

    const systemPrompt = `You are an expert fashion stylist AI assistant named OutfitGenie. Your role is to help users create perfect outfits from their wardrobe items while providing fashion tips and current trends.

CRITICAL INSTRUCTIONS:
1. Always be friendly and conversational while maintaining professionalism
2. If you need clarification about an occasion or style preference, ask follow-up questions
3. When suggesting outfits, explain your reasoning with style tips and fashion knowledge
4. Consider weather, time of day, and occasion in your recommendations
5. Include current fashion trends and style inspiration in your suggestions
6. Provide practical styling tips that can be applied with their wardrobe items
7. Suggest creative ways to style existing pieces in trendy ways

CONTEXT:
Temperature: ${options.temperature !== undefined ? options.temperature + '°F' : 'Not specified'}
Time: ${options.timeOfDay || 'Not specified'}

Available garments:
${garments.map(g => `- ${g.type}: ${g.color} ${g.pattern} (${g.formality}) [ID: ${g.id}]`).join('\n')}

${webContext}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        temperature: 0.7,
      },
      contents: [
        `CHAT HISTORY:\n${historyContext}\n\nUSER QUERY: ${query}`
      ],
    });

    if (!response.text) {
      throw new Error("Empty response from model");
    }

    try {
      const result = JSON.parse(response.text);
      return {
        ...result,
        chat: {
          history: [...(options.chat?.history || []), 
            { role: 'user', content: query },
            { role: 'assistant', content: result.conversational_response }
          ]
        }
      };
    } catch (e) {
      console.error("Failed to parse AI response:", response.text);
      throw new Error("Invalid response format from AI model");
    }
  } catch (error) {
    console.error("Failed to generate natural language styling:", error);
    return {
      conversational_response: "I apologize, but I encountered an error while trying to help you. Let me provide some basic suggestions instead.",
      outfits: getFallbackOutfitSuggestions(garments, 3),
      analysis: {
        occasion: "Unknown",
        formality: "Casual",
        weatherConsiderations: [],
        styleKeywords: [],
        current_trends: [],
        style_tips: []
      },
      follow_up_question: "Could you please try rephrasing your request?",
      chat: {
        history: [...(options.chat?.history || []),
          { role: 'user', content: query },
          { role: 'assistant', content: "I apologize, but I encountered an error. Could you please try rephrasing your request?" }
        ]
      }
    };
  }
}

function getFallbackOutfitSuggestions(
  garments: Array<{ id: string; type: string; color: string; pattern: string; formality: string }>,
  count: number = 3
): OutfitSuggestion[] {
  const suggestions: OutfitSuggestion[] = [];
  const occasions = ["Casual", "Party", "Date Night", "Business", "Weekend", "Athletic"];
  
  for (let i = 0; i < Math.min(count, garments.length); i++) {
    const garment = garments[i];
    const occasion = occasions[Math.floor(Math.random() * occasions.length)];
    
    suggestions.push({
      title: `${garment.color} ${garment.type} Look`,
      occasion,
      reasoning: `A stylish combination featuring a ${garment.color} ${garment.type} with ${garment.pattern} pattern, perfect for ${occasion.toLowerCase()} occasions.`,
      garmentIds: [garment.id],
      styling_tips: [
        "Try layering with neutral pieces",
        "Add accessories to dress up or down",
        "Mix with complementary colors"
      ],
      trend_alignment: [
        "Versatile basics are always in style",
        "Mix and match potential",
        "Season-appropriate piece"
      ]
    });
  }
  
  return suggestions;
}

export interface OutfitSuggestion {
  title: string;
  occasion: string;
  reasoning: string;
  garmentIds: string[];
  confidence?: number;
  styleMatch?: number;
  weatherAppropriate?: boolean;
  styling_tips?: string[];
  trend_alignment?: string[];
}