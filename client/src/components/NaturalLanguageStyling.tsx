import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { StylingQuery, StylingResponse } from '@shared/types/styling';
import type { Outfit } from '@/components/OutfitCard';
import { MessageSquare, Send, Bot } from 'lucide-react';

interface Message {
  type: 'user' | 'assistant';
  content: string;
  outfits?: StylingResponse;
  timestamp: Date;
}

export function NaturalLanguageStyling() {
  const [messages, setMessages] = useState<Message[]>([
    {
      type: 'assistant',
      content: 'Hello! I\'m your AI styling assistant. Tell me about the occasion or event you\'re dressing for, and I\'ll help you create the perfect outfit from your wardrobe. You can mention things like:\n\n• The type of event or occasion\n• The time of day\n• The current weather or temperature\n• The style you\'re going for',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { 
      type: 'user', 
      content: userMessage,
      timestamp: new Date()
    }]);
    setLoading(true);

    try {
      // Get current time for context
      const hour = new Date().getHours();
      let timeOfDay: string;
      if (hour < 12) timeOfDay = 'morning';
      else if (hour < 17) timeOfDay = 'afternoon';
      else if (hour < 20) timeOfDay = 'evening';
      else timeOfDay = 'night';

      const stylingQuery: StylingQuery = {
        query: userMessage,
        timeOfDay,
      };

      // Convert messages to chat history format
      const chatHistory = messages.map(msg => ({
        role: msg.type as 'user' | 'assistant',
        content: msg.content
      }));

      const response = await fetch('/api/styling/natural-language', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...stylingQuery,
          chatHistory
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        if (response.status === 400 && data.error?.includes("You need at least")) {
          setMessages(prev => [...prev, {
            type: 'assistant',
            content: 'I notice your wardrobe is a bit empty. To help you create great outfits, I need at least 2 garments in your wardrobe. Would you like to add some items now?',
            timestamp: new Date()
          }]);
          return;
        }
        throw new Error(data.error || 'Failed to get styling suggestions');
      }

      const stylingResponse = data as StylingResponse;
      
      setMessages(prev => [
        ...prev,
        {
          type: 'assistant' as const,
          content: stylingResponse.conversational_response,
          outfits: stylingResponse,
          timestamp: new Date()
        },
        // Add follow-up question if available
        ...(stylingResponse.follow_up_question ? [{
          type: 'assistant' as const,
          content: stylingResponse.follow_up_question,
          timestamp: new Date()
        }] : [])
      ]);

    } catch (error) {
      console.error('Error:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate outfit suggestions. Please try again.',
        variant: 'destructive',
      });
      
      setMessages(prev => [...prev, {
        type: 'assistant',
        content: 'I apologize, but I encountered an error while trying to generate outfit suggestions. Could you please try rephrasing your request?',
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)]">
      <Card className="flex-1 flex flex-col">
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {messages.map((message, i) => (
              <div
                key={i}
                className={`flex ${
                  message.type === 'user' ? 'justify-end' : 'justify-start'
                } gap-2`}
              >
                {message.type === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-5 h-5" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-lg p-4 ${
                    message.type === 'user'
                      ? 'bg-primary text-primary-foreground ml-12'
                      : 'bg-muted'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{message.content}</div>
                  {message.outfits && (
                    <div className="mt-4 grid gap-4">
                      {message.outfits.outfits.map((outfit, i) => (
                        <div
                          key={i}
                          className="bg-background rounded-lg p-4 space-y-4"
                        >
                          <h3 className="font-medium">{outfit.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            {outfit.reasoning}
                          </p>
                          
                          {outfit.styling_tips && outfit.styling_tips.length > 0 && (
                            <div className="space-y-2">
                              <h4 className="text-sm font-medium text-primary">Styling Tips:</h4>
                              <ul className="text-sm text-muted-foreground list-disc pl-4">
                                {outfit.styling_tips.map((tip, j) => (
                                  <li key={j}>{tip}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          
                          {outfit.trend_alignment && outfit.trend_alignment.length > 0 && (
                            <div className="space-y-2">
                              <h4 className="text-sm font-medium text-primary">Current Trends:</h4>
                              <ul className="text-sm text-muted-foreground list-disc pl-4">
                                {outfit.trend_alignment.map((trend, j) => (
                                  <li key={j}>{trend}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                      
                      {message.outfits.analysis.style_tips && (
                        <div className="mt-4 bg-muted/50 rounded-lg p-4 space-y-2">
                          <h4 className="font-medium">General Style Tips:</h4>
                          <ul className="text-sm text-muted-foreground list-disc pl-4">
                            {message.outfits.analysis.style_tips.map((tip, i) => (
                              <li key={i}>{tip}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {message.outfits.analysis.current_trends && (
                        <div className="mt-2 bg-muted/50 rounded-lg p-4 space-y-2">
                          <h4 className="font-medium">Fashion Trends:</h4>
                          <ul className="text-sm text-muted-foreground list-disc pl-4">
                            {message.outfits.analysis.current_trends.map((trend, i) => (
                              <li key={i}>{trend}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {message.type === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-5 h-5 text-primary-foreground" />
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex justify-start gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="bg-muted max-w-[80%] rounded-lg p-4">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
        <CardContent className="p-4 border-t">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              placeholder="Describe what you'd like to wear..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" size="icon" disabled={loading || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}