import { useState } from "react";
import { OutfitCard } from "@/components/OutfitCard";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { useLocation } from "wouter";
import shirtImage from '@assets/generated_images/White_casual_shirt_sample_a3b45850.png';
import jeansImage from '@assets/generated_images/Navy_blue_jeans_sample_0d2fe1da.png';
import jacketImage from '@assets/generated_images/Black_leather_jacket_sample_636b4ac3.png';
import blazerImage from '@assets/generated_images/Gray_formal_blazer_sample_f5297174.png';
import pantsImage from '@assets/generated_images/Beige_khaki_pants_sample_7b5515f0.png';
import dressImage from '@assets/generated_images/Red_summer_dress_sample_8db51ac2.png';

//todo: remove mock functionality
const mockOutfits = [
  {
    id: 'outfit-1',
    title: 'Casual Friday',
    occasion: 'Casual',
    items: [
      { id: 'g1', imageUrl: shirtImage, type: 'Shirt' },
      { id: 'g2', imageUrl: jeansImage, type: 'Jeans' },
      { id: 'g3', imageUrl: jacketImage, type: 'Jacket' }
    ],
    reasoning: 'Classic white shirt and navy jeans create a timeless casual look. The black leather jacket adds edge and structure.'
  },
  {
    id: 'outfit-2',
    title: 'Business Meeting',
    occasion: 'Formal',
    items: [
      { id: 'g5', imageUrl: blazerImage, type: 'Blazer' },
      { id: 'g6', imageUrl: pantsImage, type: 'Pants' },
      { id: 'g1', imageUrl: shirtImage, type: 'Shirt' }
    ],
    reasoning: 'Sharp gray blazer paired with beige chinos and white shirt creates professional polish perfect for important meetings.'
  },
  {
    id: 'outfit-3',
    title: 'Date Night',
    occasion: 'Evening',
    items: [
      { id: 'g4', imageUrl: dressImage, type: 'Dress' },
      { id: 'g3', imageUrl: jacketImage, type: 'Jacket' },
    ],
    reasoning: 'Elegant red dress makes a statement. Add the leather jacket for a contemporary edge and comfort in cooler weather.'
  },
];

export default function Outfits() {
  const [, setLocation] = useLocation();
  const [outfits] = useState(mockOutfits);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = () => {
    console.log('Generating new outfits...');
    setIsGenerating(true);
    setTimeout(() => setIsGenerating(false), 2000);
  };

  if (outfits.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <EmptyState
          title="No outfit suggestions yet"
          description="Upload some clothing items to your wardrobe first, then we'll generate personalized outfit combinations for you."
          actionLabel="Go to Upload"
          onAction={() => setLocation('/upload')}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-mesh">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-serif font-bold mb-2">Outfit Suggestions</h1>
            <p className="text-lg text-muted-foreground">
              AI-powered outfit combinations based on your wardrobe
            </p>
          </div>
          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="premium-shadow-lg"
            data-testid="button-generate-outfits"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            {isGenerating ? 'Generating...' : 'Generate New'}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {outfits.map((outfit) => (
            <OutfitCard
              key={outfit.id}
              outfit={outfit}
              onSave={(id) => console.log('Save outfit:', id)}
              onShuffle={(id) => console.log('Shuffle outfit:', id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
