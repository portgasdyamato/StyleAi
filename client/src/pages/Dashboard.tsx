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
      <div className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-accent/5 to-background">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(var(--primary)/0.15),transparent_50%),radial-gradient(circle_at_70%_60%,hsl(var(--accent)/0.1),transparent_50%)]" />
        <div className="relative max-w-7xl mx-auto px-6 py-24 md:py-32">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl md:text-7xl font-serif font-bold mb-6 leading-tight">
                Your AI-Powered
                <span className="block bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                  Style Assistant
                </span>
              </h1>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Transform your closet into a smart wardrobe. Upload your clothing, get personalized AI outfit suggestions, and never wonder what to wear again.
              </p>
              <div className="flex gap-4 flex-wrap">
                <Link href="/upload">
                  <Button size="lg" className="premium-shadow-lg" data-testid="button-hero-upload">
                    <Upload className="h-5 w-5 mr-2" />
                    Upload Your First Items
                  </Button>
                </Link>
                <Link href="/outfits">
                  <Button size="lg" variant="outline" data-testid="button-hero-outfits">
                    <Sparkles className="h-5 w-5 mr-2" />
                    Explore Outfits
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 blur-3xl" />
              <img
                src={heroImage}
                alt="Organized closet"
                className="relative rounded-2xl premium-shadow-lg w-full h-auto"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="border-card-border premium-shadow hover-elevate transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Items</CardTitle>
              <div className="p-2 rounded-lg bg-primary/10">
                <Shirt className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold bg-gradient-to-br from-primary to-accent bg-clip-text text-transparent" data-testid="text-total-items">8</div>
              <p className="text-sm text-muted-foreground mt-1">
                In your wardrobe
              </p>
            </CardContent>
          </Card>

          <Card className="border-card-border premium-shadow hover-elevate transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Outfits Created</CardTitle>
              <div className="p-2 rounded-lg bg-accent/10">
                <Sparkles className="h-5 w-5 text-accent" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold bg-gradient-to-br from-accent to-primary bg-clip-text text-transparent" data-testid="text-outfits-created">12</div>
              <p className="text-sm text-muted-foreground mt-1">
                AI-powered combinations
              </p>
            </CardContent>
          </Card>

          <Card className="border-card-border premium-shadow hover-elevate transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Days Active</CardTitle>
              <div className="p-2 rounded-lg bg-primary/10">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold bg-gradient-to-br from-primary to-accent bg-clip-text text-transparent" data-testid="text-days-active">5</div>
              <p className="text-sm text-muted-foreground mt-1">
                Since you joined
              </p>
            </CardContent>
          </Card>
        </div>

        <section className="mb-12">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-serif font-bold mb-2">Today's Outfit Suggestion</h2>
              <p className="text-muted-foreground">Curated just for you</p>
            </div>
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
