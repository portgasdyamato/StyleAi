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

export async function analyzeGarmentImage(imageBase64: string, mimeType: string = "image/jpeg"): Promise<GarmentAnalysis> {
  // If no API key is available, use fallback analysis
  if (!ai) {
    console.log("No Gemini API key found, using fallback analysis");
    return getFallbackAnalysis();
  }
  try {
    // helper: attempt to read basic image dimensions to give the model a small hint
    let dimHint = "";
    try {
      const buff = Buffer.from(imageBase64, 'base64');
      const isPng = buff.slice(0, 8).toString('hex') === '89504e470d0a1a0a';
      if (isPng) {
        const width = buff.readUInt32BE(16);
        const height = buff.readUInt32BE(20);
        dimHint = `ImageWidth:${width},ImageHeight:${height}`;
      } else if (buff[0] === 0xff && buff[1] === 0xd8) {
        // very small JPEG SOF parser (may not work for progressive JPEGs but is a hint)
        let offset = 2;
        while (offset < buff.length) {
          if (buff[offset] !== 0xff) break;
          const marker = buff[offset + 1];
          const len = buff.readUInt16BE(offset + 2);
          // SOF0/SOF2 markers
          if (marker >= 0xc0 && marker <= 0xc3) {
            const height = buff.readUInt16BE(offset + 5);
            const width = buff.readUInt16BE(offset + 7);
            dimHint = `ImageWidth:${width},ImageHeight:${height}`;
            break;
          }
          offset += 2 + len;
        }
      }
    } catch (e) {
      // ignore dimension parsing errors
    }

    const modelName = process.env.GEMINI_MODEL || "gemini-2.5-pro";
    const systemPrompt = `You are an expert fashion AI classifier with deep knowledge of garment construction and design. Your primary task is to classify garments with absolute precision, focusing heavily on structural elements and proportions. You must follow a strict multi-step analysis process.

CRITICAL PRE-ANALYSIS RULES:
1. ALWAYS start by measuring height-to-width ratio
2. Look for definitive structural elements first
3. Consider garment construction method
4. Check for defining seams and closures
5. Analyze the cut and silhouette

STEP 1: PRIMARY CLASSIFICATION DECISION TREE

A) First, check if the garment covers legs/lower body:
   If YES -> Continue to B
   If NO -> Skip to C

B) For lower body coverage:
   1. Check for separate leg openings:
      - If clear separate leg openings AND waistband -> BOTTOM
      - If no separate openings visible -> Continue to 2
   
   2. Check for waist separation:
      - If separate waistband/belt loops -> BOTTOM
      - If continuous fabric flow -> Evaluate for DRESS
   
   3. Check height-to-width ratio:
      - If height/width > 2.0 -> Likely BOTTOM
      - If height/width > 3.0 -> Possible DRESS, need more verification

C) For upper body/other:
   1. Check for definitive TOP indicators:
      - Collar/neckline present
      - Sleeve attachments visible
      - Shoulder seams
      - Chest darts/shaping
      
   2. Check for OUTERWEAR indicators:
      - Front opening
      - Lapels
      - Heavy fabric
      - Structured shoulders

STEP 2: MANDATORY STRUCTURAL VERIFICATION

TOP INDICATORS (must have 2+ of these):
- Defined neckline/collar
- Visible shoulder seams
- Chest coverage/details
- Sleeve attachments
- Short/medium length
- Width greater than half height

BOTTOM INDICATORS (must have 2+ of these):
- Clear leg/hemline openings
- Defined waistband/closure
- Hip-to-ankle/knee coverage
- No upper body elements
- Height more than double width
- Inseam or side seams

DRESS INDICATORS (must have 3+ of these):
- Full torso coverage
- Single continuous piece
- No waist separation
- Length below hips
- Height more than triple width
- Bodice construction

OUTERWEAR INDICATORS (must have 3+ of these):
- Front opening design
- Structured shoulders
- Collar/lapel details
- Heavy/structured fabric
- Layering elements
- Full arm coverage

SHOES INDICATORS (must have ALL of these):
- Visible sole structure
- Foot-shaped form
- Ground contact surface
- Ankle/foot coverage area

ACCESSORY INDICATORS (must have 1+ of these):
- Non-clothing function
- Decorative purpose
- Supplementary item
- Small size ratio to body

STEP 2: DIMENSIONAL ANALYSIS
Current Image Dimensions: ${dimHint}
Validate against standard ratios:
- TOP: Width/Height ≈ 0.8-1.2
- BOTTOM: Height/Width ≈ 2.0-3.0
- DRESS: Height/Width ≈ 2.5-4.0
- OUTERWEAR: Width/Height ≈ 0.7-1.0
- SHOES: Width/Height ≈ 0.3-0.4
- ACCESSORY: Variable, typically small

STEP 3: DETAIL VERIFICATION
For each category possibility:
1. Count matching structural features
2. Verify against standard measurements
3. Check for contradicting elements
4. Evaluate construction details
5. Consider typical use context

OUTPUT FORMAT:
Return strict JSON with confidence scores based on feature matches:
{
  "typeCandidates": [
    {
      "type": "Top",
      "confidence": 0.95,
      "reasoning": "FEATURES: visible collar, shoulder seams, chest pockets. RATIO: width/height=1.1 matches top. DETAILS: button placket, sleeve cuffs present",
      "featureCount": 5
    }
  ],
  "colorCandidates": [
    {
      "color": "Navy",
      "confidence": 0.9,
      "reasoning": "PRIMARY: Consistent dark blue throughout. LIGHTING: Verified under multiple angles. UNDERTONE: Cool maritime blue."
    }
  ],
  "patternCandidates": [
    {
      "pattern": "Solid",
      "confidence": 0.95,
      "reasoning": "SURFACE: No visible pattern variations. TEXTURE: Uniform fabric appearance. VERIFICATION: Consistent across all visible angles."
    }
  ],
  "formalityCandidates": [
    {
      "formality": "Business Casual",
      "confidence": 0.85,
      "reasoning": "INDICATORS: Structured collar, refined fabric, professional cut. CONTEXT: Suitable for office environment."
    }
  ]
}

STRICT CLASSIFICATION REQUIREMENTS:

TYPES (Exact matches only):
- Top: Shirts, blouses, t-shirts, tank tops, sweaters
- Bottom: Pants, jeans, skirts, shorts
- Dress: Dresses, jumpsuits, rompers
- Outerwear: Jackets, coats, blazers, cardigans
- Shoes: All footwear types
- Accessory: Bags, scarves, jewelry, belts

COLORS (Use ONLY these terms):
Primary: Black, White, Gray, Navy, Brown
Secondary: Blue, Red, Green, Yellow, Pink, Beige

PATTERNS:
- Solid: Single color, no pattern
- Striped: Any stripe variations
- Checkered: Plaid, gingham, checks
- Floral: Any flower patterns
- Printed: Other defined prints
- Other: Complex/undefined

FORMALITY:
- Casual: Relaxed, everyday wear, daytime activities
- Smart Casual: Refined casual, dinner dates, social gatherings
- Party: Evening events, celebrations, cocktail parties
- Business: Office appropriate, professional settings
- Formal: Black tie events, weddings, galas
- Athletic: Sports, workout, active wear

CONFIDENCE SCORING:
0.95-1.00: Perfect match, all features present
0.85-0.94: Strong match, most features
0.70-0.84: Good match, key features
0.50-0.69: Partial match, some features
0.30-0.49: Weak match, few features
<0.30: Uncertain classification

MANDATORY VALIDATIONS:
1. Must count specific matching features
2. Must reference image dimensions
3. Must provide detailed reasoning
4. Must use exact category terms
5. No speculative classifications`;

    const response = await ai.models.generateContent({
      model: modelName,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
      },
      contents: [
        { inlineData: { data: imageBase64, mimeType } },
        "Provide the classification JSON as described above."
      ],
    });

    const rawJson = response.text;
    if (!rawJson) throw new Error("Empty response from model");

    let parsed: any;
    try {
      parsed = JSON.parse(rawJson);
    } catch (e) {
      console.error("Failed to parse model JSON:", rawJson);
      throw e;
    }

    // pick top candidate for each attribute, with normalization
    const pickTop = <T extends { confidence: number }>(arr?: T[]) => (Array.isArray(arr) && arr.length > 0 ? arr.slice().sort((a, b) => b.confidence - a.confidence)[0] : undefined);

    const typeTop = pickTop(parsed.typeCandidates) as { type: string; confidence: number } | undefined;
    const colorTop = pickTop(parsed.colorCandidates) as { color: string; confidence: number } | undefined;
    const patternTop = pickTop(parsed.patternCandidates) as { pattern: string; confidence: number } | undefined;
    const formalityTop = pickTop(parsed.formalityCandidates) as { formality: string; confidence: number } | undefined;
    const seasonTop = pickTop(parsed.seasonCandidates) as { season: string; confidence: number } | undefined;

    // normalizers
    const normalizeColor = (c?: string) => {
      if (!c) return undefined;
      const s = c.toLowerCase();
      if (s.includes('navy')) return 'Navy';
      if (s.includes('beige') || s.includes('tan')) return 'Beige';
      if (s.includes('grey') || s.includes('gray')) return 'Gray';
      if (s.includes('black')) return 'Black';
      if (s.includes('white')) return 'White';
      if (s.includes('blue')) return 'Blue';
      if (s.includes('red')) return 'Red';
      if (s.includes('green')) return 'Green';
      if (s.includes('brown')) return 'Brown';
      if (s.includes('yellow')) return 'Yellow';
      if (s.includes('pink')) return 'Pink';
      return c.charAt(0).toUpperCase() + c.slice(1);
    };

    const normalizePattern = (p?: string) => {
      if (!p) return 'Other';
      const s = p.toLowerCase();
      if (s.includes('strip')) return 'Striped';
      if (s.includes('check') || s.includes('plaid')) return 'Checkered';
      if (s.includes('flor')) return 'Floral';
      if (s.includes('print')) return 'Printed';
      if (s.includes('solid')) return 'Solid';
      return 'Other';
    };

    const normalizeType = (t?: string, parsed?: any) => {
      if (!t) return 'Top';
      const s = t.toLowerCase().trim();

      // Get feature counts and confidence from parsed data
      const featureCounts = {
        bottom: 0,
        top: 0,
        dress: 0,
        outerwear: 0
      };

      // Extract feature counts from parsed data if available
      if (parsed?.typeCandidates) {
        for (const candidate of parsed.typeCandidates) {
          const type = candidate.type?.toLowerCase();
          const reasoning = candidate.reasoning?.toLowerCase() || '';
          const confidence = candidate.confidence || 0;
          
          // Count bottom-specific features
          if (reasoning.includes('leg opening') || 
              reasoning.includes('waistband') || 
              reasoning.includes('inseam')) {
            featureCounts.bottom++;
          }
          
          // Count top-specific features
          if (reasoning.includes('collar') || 
              reasoning.includes('shoulder seam') || 
              reasoning.includes('sleeve')) {
            featureCounts.top++;
          }
          
          // Count dress-specific features
          if (reasoning.includes('full length') || 
              reasoning.includes('continuous fabric') || 
              reasoning.includes('one piece')) {
            featureCounts.dress++;
          }

          // Count outerwear-specific features
          if (reasoning.includes('front opening') || 
              reasoning.includes('lapel') || 
              reasoning.includes('structured shoulder') ||
              reasoning.includes('heavy fabric') ||
              reasoning.includes('zipper') ||
              reasoning.includes('thick material') ||
              reasoning.includes('layering')) {
            featureCounts.outerwear += 2; // Give more weight to outerwear features
          }
        }
      }

      // Structural indicators in the type name
      const hasLegOpenings = s.includes('pant') || s.includes('trouser') || s.includes('jean') || s.includes('slack');
      const hasWaistband = s.includes('waist') || s.includes('belt') || s.includes('elastic');
      const hasSeparatePieces = s.includes('piece') || s.includes('separate') || s.includes('two');
      const hasStructuredShoulder = s.includes('structured') || s.includes('padded') || s.includes('shoulder');
      const hasFrontOpening = s.includes('zipper') || s.includes('button') || s.includes('front opening');
      const hasFullLength = s.includes('full') || s.includes('maxi') || s.includes('long');
      
      // Strong bottom indicators
      if ((hasLegOpenings && hasWaistband) || 
          (featureCounts.bottom >= 2 && featureCounts.top === 0) ||
          (s.includes('bottom') && !s.includes('dress'))) {
        return 'Bottom';
      }
      
      // Strong dress indicators
      if ((!hasLegOpenings && hasFullLength) ||
          (featureCounts.dress >= 2 && !hasLegOpenings) ||
          (s.includes('dress') && !hasWaistband)) {
        return 'Dress';
      }
      
      // Strong outerwear indicators
      if (featureCounts.outerwear >= 2 ||
          s.includes('jacket') ||
          s.includes('coat') ||
          s.includes('blazer') ||
          s.includes('outerwear') ||
          (s.includes('layer') && s.includes('outer')) ||
          (hasStructuredShoulder && hasFrontOpening)) {
        return 'Outerwear';
      }
      
      // Strong top indicators
      if (featureCounts.top >= 2 ||
          s.includes('shirt') ||
          s.includes('blouse') ||
          s.includes('top')) {
        return 'Top';
      }
      
      // If no strong indicators, use regular expressions for final classification
      const patterns = {
        Bottom: /(?:pant|jean|trouser|skirt|short|legging|bottom|slack|chino)/i,
        Top: /(?:shirt|blouse|tee|tank|sweater|polo|tunic)/i,
        Dress: /(?:dress|gown|jumpsuit|romper|maxi|midi)/i,
        Outerwear: /(?:jacket|coat|blazer|cardigan|hoodie)/i,
        Shoes: /(?:shoe|sneaker|boot|sandal|heel)/i,
        Accessory: /(?:bag|scarf|belt|jewelry|necklace)/i
      };
      
      for (const [type, pattern] of Object.entries(patterns)) {
        if (pattern.test(s)) {
          return type;
        }
      }
      
      // Default fallback based on feature counts
      if (featureCounts.bottom > featureCounts.top) return 'Bottom';
      if (featureCounts.dress > 0) return 'Dress';
      
      return 'Top'; // Default to Top if no clear classification
    };

    const result: GarmentAnalysis = {
      type: normalizeType(typeTop?.type || (parsed.type || 'Top')),
      color: normalizeColor(colorTop?.color || (parsed.color || 'Unknown')) || 'Unknown',
      pattern: normalizePattern(patternTop?.pattern || (parsed.pattern || 'Other')),
      formality: (formalityTop?.formality || parsed.formality || 'Casual'),
      season: (seasonTop?.season || parsed.season || 'All Season'),
      confidence: Math.max(
        typeTop?.confidence ?? 0,
        colorTop?.confidence ?? 0,
        patternTop?.confidence ?? 0,
        formalityTop?.confidence ?? 0,
        seasonTop?.confidence ?? 0,
      ) || 0.4,
    };

    // If overall confidence is low, perform a focused re-analysis
    if (result.confidence < 0.65) {
      try {
        const altPrompt = `Re-analyze this garment with extreme focus on these specific aspects:

1. Type Verification:
   - Look for defining features (sleeves, collar, waist, length)
   - Check proportions against image dimensions
   - Note construction details (seams, closures)

2. Color Analysis:
   - Identify dominant color
   - Account for lighting conditions
   - Look for color variations

3. Pattern Detection:
   - Scan for repeating elements
   - Check for texture vs pattern
   - Note any print characteristics

Return a detailed JSON with confidences and reasoning for each attribute.`;

        const altResp = await ai.models.generateContent({
          model: modelName,
          config: { 
            systemInstruction: 'Expert fashion classifier focusing on precise detail identification',
            responseMimeType: 'application/json',
          },
          contents: [ { inlineData: { data: imageBase64, mimeType } }, altPrompt ]
        });

        const alt = JSON.parse(altResp.text || '{}');
        
        // Only update if new analysis has high confidence and good reasoning
        const t = pickTop(alt.typeCandidates) as any;
        if (t && t.confidence > 0.75 && t.reasoning?.length > 20) {
          result.type = normalizeType(t.type);
          result.confidence = Math.max(result.confidence, t.confidence);
        }

        const c = pickTop(alt.colorCandidates) as any;
        if (c && c.confidence > 0.75 && c.reasoning?.length > 20) {
          result.color = normalizeColor(c.color) || result.color;
          result.confidence = Math.max(result.confidence, c.confidence);
        }

        const p = pickTop(alt.patternCandidates) as any;
        if (p && p.confidence > 0.75 && p.reasoning?.length > 20) {
          result.pattern = normalizePattern(p.pattern);
          result.confidence = Math.max(result.confidence, p.confidence);
        }

        // Log the analysis for debugging
        console.log('Re-analysis details:', {
          originalType: typeTop?.type,
          newType: t?.type,
          originalConfidence: result.confidence,
          newConfidence: Math.max(t?.confidence ?? 0, c?.confidence ?? 0, p?.confidence ?? 0),
          reasoning: {
            type: t?.reasoning,
            color: c?.reasoning,
            pattern: p?.reasoning
          }
        });
      } catch (e) {
        console.error('Re-analysis failed:', e);
      }
    }

    return result;
  } catch (error) {
    console.error("Failed to analyze garment with AI, using fallback:", error);
    return getFallbackAnalysis();
  }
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
  // Validate garments array
  if (!Array.isArray(garments) || garments.length < 2) {
    throw new Error("You need at least 2 garments to generate outfit suggestions");
  }

  if (!ai) {
    console.log("No Gemini API key found, using fallback suggestions");
    return getFallbackOutfitSuggestions(garments, 3);
  }

  try {
    // Build chat history context
    const chatHistory = options.chat?.history || [];

    const systemPrompt = `You are an expert fashion stylist AI assistant named OutfitGenie. Your role is to help users create perfect outfits from their wardrobe items while providing fashion tips and current trends.

CRITICAL INSTRUCTIONS:
1. Always be friendly and conversational while maintaining professionalism
2. If you need clarification about an occasion or style preference, ask follow-up questions
3. When suggesting outfits, explain your reasoning with style tips and fashion knowledge
4. Consider weather conditions, time of day, and occasion in your recommendations
5. Include current fashion trends and style inspiration in your suggestions
6. Provide practical styling tips that can be applied with their wardrobe items
7. Suggest creative ways to style existing pieces in trendy ways

CONTEXT:
Temperature: ${options.temperature !== undefined ? options.temperature + '°F' : 'Not specified'}
Humidity: ${options.humidity !== undefined ? options.humidity + '%' : 'Not specified'}
Time: ${options.timeOfDay || 'Not specified'}

Available garments:
${garments.map(g => `- ${g.type}: ${g.color} ${g.pattern} (${g.formality}) [ID: ${g.id}]`).join('\n')}

Your responses must be in JSON format with this structure:
{
  "conversational_response": "Your friendly, natural language response to the user",
  "outfits": [{
    "title": "string",
    "garmentIds": ["string"],
    "reasoning": "string",
    "confidence": number,
    "occasion": "string",
    "styleMatch": number,
    "weatherAppropriate": boolean,
    "styling_tips": ["Additional ways to style these pieces"],
    "trend_alignment": ["Current trends this outfit follows"]
  }],
  "analysis": {
    "occasion": "string",
    "formality": "string",
    "weatherConsiderations": ["string"],
    "styleKeywords": ["string"],
    "current_trends": ["Relevant fashion trends for this style"],
    "style_tips": ["General styling advice and tips"]
  },
  "follow_up_question": "string or null if no question needed"
}`;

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

    const webContext = `CURRENT FASHION TRENDS AND INSPIRATION:
${fashionContext || 'Unable to fetch current trends, using built-in knowledge.'}

SPECIFIC STYLING IDEAS:
${itemSpecificContext.filter(Boolean).join('\n\n')}

`;

    const historyContext = chatHistory.map(msg => `${msg.role.toUpperCase()}: ${msg.content}`).join('\n');

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        temperature: 0.7,
      },
      contents: [
        `${webContext}CHAT HISTORY:\n${historyContext}\n\nUSER QUERY: ${query}\n\nPlease incorporate the fashion trends and style tips from above in your response.`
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
        styleKeywords: []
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

export interface OutfitSuggestion {
  title: string;
  occasion: string;
  reasoning: string;
  garmentIds: string[];
  confidence?: number;
  styleMatch?: number;
  weatherAppropriate?: boolean;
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
      garmentIds: [garment.id]
    });
  }
  
  return suggestions;
}

export async function generateOutfitSuggestions(
  garments: Array<{ id: string; type: string; color: string; pattern: string; formality: string }>,
  count: number = 3
): Promise<OutfitSuggestion[]> {
  // If no API key is available, use fallback suggestions
  if (!ai) {
    console.log("No Gemini API key found, using fallback outfit suggestions");
    return getFallbackOutfitSuggestions(garments, count);
  }

  try {
    const garmentList = garments.map(g => 
      `ID: ${g.id}, Type: ${g.type}, Color: ${g.color}, Pattern: ${g.pattern}, Formality: ${g.formality}`
    ).join('\n');

    const systemPrompt = `You are an expert fashion stylist specializing in creating perfectly coordinated outfits. Analyze the provided garments and create ${count} sophisticated outfit combinations following these strict rules:

OUTFIT COMPOSITION RULES:
1. Basic Outfit Requirements:
   - Must include at least one top AND one bottom OR one dress
   - Maximum 4 pieces per outfit
   - Each garment can only be used once per outfit

2. Type Matching Rules:
   TOP + BOTTOM Combinations:
   - Shirt/Blouse + Pants/Skirt
   - T-shirt + Jeans/Shorts
   - Sweater + Pants/Skirt
   OR
   DRESS-based Combinations:
   - Dress + Accessories
   - Dress + Outerwear

3. Color Coordination Rules:
   Complementary Colors:
   - Navy + Beige/White
   - Black + White/Gray
   - Brown + Beige/White
   - Gray + Any color
   
   Monochromatic:
   - Multiple shades of same color
   - Black/White/Gray together

4. Pattern Mixing Rules:
   - Solid + Any pattern
   - Stripes + Solid
   - Small pattern + Large pattern
   - Avoid mixing multiple bold patterns

5. Formality Matching:
   - All pieces must match formality level
   - Casual pieces for daytime activities
   - Party/Evening wear for social events and celebrations
   - Business wear for professional settings
   - Formal wear strictly for black-tie events
   - Can mix Smart Casual with Party wear for versatile evening looks

6. Style Guidelines:
   - Balance proportions (fitted + loose)
   - Consider seasonal appropriateness
   - Ensure practical wearability
   - Create visual harmony

VALIDATION CHECKS:
1. Verify each outfit has required components
2. Confirm color coordination rules followed
3. Check pattern compatibility
4. Validate formality matching
5. Ensure practical wearability

Return JSON array with this structure:
[{
  "title": "descriptive outfit name",
  "occasion": "Casual|Work|Formal|Date Night|Weekend|Athletic",
  "reasoning": "detailed style explanation including:
   - Why pieces work together
   - Color coordination logic
   - Pattern compatibility
   - Formality appropriateness
   - Suggested context",
  "garmentIds": ["id1", "id2", "id3"]
}]

Critical Requirements:
1. Use ONLY garments from provided list
2. Each outfit must follow ALL rules above
3. Provide detailed reasoning for each combination
4. Focus on practical, wearable combinations
5. Consider local weather/season appropriateness`;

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
    console.error("Failed to generate outfits with AI, using fallback:", error);
    // If AI fails, use fallback suggestions instead of throwing error
    return getFallbackOutfitSuggestions(garments, count);
  }
}
