export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface StylingQuery {
  query: string;
  temperature?: number;
  humidity?: number;
  occasion?: string;
  timeOfDay?: string;
  desiredStyle?: string;
  chatHistory?: ChatMessage[];
}

export interface StylingResponse {
  conversational_response: string;
  outfits: Array<{
    title: string;
    garmentIds: string[];
    reasoning: string;
    confidence: number;
    occasion: string;
    styleMatch: number;
    weatherAppropriate: boolean;
    styling_tips: string[];
    trend_alignment: string[];
  }>;
  analysis: {
    occasion: string;
    formality: string;
    weatherConsiderations: string[];
    styleKeywords: string[];
    current_trends: string[];
    style_tips: string[];
  };
  follow_up_question: string | null;
  chat: {
    history: ChatMessage[];
  };
}