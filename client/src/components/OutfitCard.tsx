import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, Shuffle } from "lucide-react";
import { useState } from "react";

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
};

type OutfitCardProps = {
  outfit: Outfit;
  onSave?: (id: string) => void;
  onShuffle?: (id: string) => void;
};

export function OutfitCard({ outfit, onSave, onShuffle }: OutfitCardProps) {
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = () => {
    setIsSaved(!isSaved);
    onSave?.(outfit.id);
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
          <Heart className={`h-4 w-4 mr-2 ${isSaved ? "fill-current" : ""}`} />
          {isSaved ? "Saved" : "Save Outfit"}
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={() => onShuffle?.(outfit.id)}
          data-testid={`button-shuffle-${outfit.id}`}
        >
          <Shuffle className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
