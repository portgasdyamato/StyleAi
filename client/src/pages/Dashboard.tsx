import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shirt, Sparkles, Upload, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import heroImage from '@assets/generated_images/Elegant_organized_closet_background_e615e16d.png';
import { OutfitCard } from "@/components/OutfitCard";
import shirtImage from '@assets/generated_images/White_casual_shirt_sample_a3b45850.png';
import jeansImage from '@assets/generated_images/Navy_blue_jeans_sample_0d2fe1da.png';
import jacketImage from '@assets/generated_images/Black_leather_jacket_sample_636b4ac3.png';

//todo: remove mock functionality
const mockOutfit = {
  id: 'outfit-today-1',
  title: 'Monday Confidence',
  occasion: 'Business Casual',
  items: [
    { id: 'g1', imageUrl: shirtImage, type: 'Shirt' },
    { id: 'g2', imageUrl: jeansImage, type: 'Jeans' },
    { id: 'g3', imageUrl: jacketImage, type: 'Jacket' }
  ],
  reasoning: 'Perfect for a productive Monday. Smart casual with professional polish.'
};

export default function Dashboard() {
  return (
    <div className="min-h-screen">
      <div className="relative h-80 overflow-hidden">
        <img
          src={heroImage}
          alt="Organized closet"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/40" />
        <div className="absolute inset-0 flex flex-col justify-center px-8 md:px-12">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-4">
            Welcome to StyleAI
          </h1>
          <p className="text-lg text-white/90 mb-6 max-w-xl">
            Your intelligent wardrobe assistant. Upload your clothes, get AI-powered outfit suggestions.
          </p>
          <div>
            <Link href="/upload">
              <Button size="lg" data-testid="button-hero-upload">
                <Upload className="h-5 w-5 mr-2" />
                Upload Your First Items
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Items</CardTitle>
              <Shirt className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-total-items">8</div>
              <p className="text-xs text-muted-foreground mt-1">
                In your wardrobe
              </p>
            </CardContent>
          </Card>

          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Outfits Created</CardTitle>
              <Sparkles className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-outfits-created">12</div>
              <p className="text-xs text-muted-foreground mt-1">
                AI-powered combinations
              </p>
            </CardContent>
          </Card>

          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Days Active</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-days-active">5</div>
              <p className="text-xs text-muted-foreground mt-1">
                Since you joined
              </p>
            </CardContent>
          </Card>
        </div>

        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-serif font-semibold">Today's Outfit Suggestion</h2>
            <Link href="/outfits">
              <Button variant="outline" size="sm" data-testid="button-view-all-outfits">
                View All
              </Button>
            </Link>
          </div>
          <div className="max-w-md">
            <OutfitCard
              outfit={mockOutfit}
              onSave={(id) => console.log('Save outfit:', id)}
              onShuffle={(id) => console.log('Shuffle outfit:', id)}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
