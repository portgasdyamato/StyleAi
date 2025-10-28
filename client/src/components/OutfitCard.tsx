import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, Shuffle } from "lucide-react";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export type OutfitItem = {
  id: string;
  imageUrl: string;
  type: string;
};

export type Outfit = {
  id: string;
  title: string;
  occasion: string;
  items: OutfitItem[];
  reasoning: string;
  favorite?: number; // 0/1 when provided from server
};

type OutfitCardProps = {
  outfit: Outfit;
  onSave?: (id: string) => void | Promise<void>;
  onShuffle?: (id: string) => void;
  onGenerate?: () => Promise<void>;
};

export function OutfitCard({ outfit, onSave, onShuffle, onGenerate }: OutfitCardProps) {
  const [isSaved, setIsSaved] = useState(Boolean(outfit.favorite));
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    setIsSaved(Boolean(outfit.favorite));
  }, [outfit.favorite, outfit.id]);

  const handleSave = async () => {
    // optimistic UI
    setIsSaved((s) => !s);
    setAnimKey((k) => k + 1);
    try {
      await onSave?.(outfit.id);
    } catch (e) {
      // revert on error
      setIsSaved((s) => !s);
    }
  };

  return (
    <Card className="overflow-hidden border-card-border premium-shadow hover-elevate transition-all duration-300" data-testid={`card-outfit-${outfit.id}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
        <div>
          <h3 className="font-serif font-semibold text-lg" data-testid={`text-outfit-title-${outfit.id}`}>
            {outfit.title}
          </h3>
          <Badge variant="secondary" className="mt-1" data-testid={`badge-occasion-${outfit.id}`}>
            {outfit.occasion}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {outfit.items.map((item) => (
            <div
              key={item.id}
              className="aspect-square rounded-md overflow-hidden border border-card-border"
            >
              <img
                src={item.imageUrl}
                alt={item.type}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
        <div className="bg-muted/50 rounded-md p-3">
          <p className="text-xs font-medium text-muted-foreground mb-1">
            Why this works
          </p>
          <p className="text-sm" data-testid={`text-reasoning-${outfit.id}`}>
            {outfit.reasoning}
          </p>
        </div>
      </CardContent>
      <CardFooter className="flex gap-2 pt-4">
        <Button
          variant={isSaved ? "default" : "outline"}
          className="flex-1"
          onClick={handleSave}
          data-testid={`button-save-${outfit.id}`}
        >
          <motion.span key={animKey} animate={{ scale: isSaved ? 1 : 1 }} whileTap={{ scale: 0.92 }}>
            <Heart className={`h-4 w-4 mr-2 ${isSaved ? "fill-current" : ""}`} />
          </motion.span>
          {isSaved ? "Saved" : "Save Outfit"}
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={async () => {
            try {
              await onShuffle?.(outfit.id);
              // Trigger a new outfit generation
              if (outfit?.items?.length >= 2) {
                await onGenerate?.();
              }
            } catch (error) {
              console.error('Failed to shuffle outfit:', error);
            }
          }}
          title="Generate new outfit with these items"
          data-testid={`button-shuffle-${outfit.id}`}
        >
          <Shuffle className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
