import { OutfitCard } from "@/components/OutfitCard";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Outfit, Garment } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function Outfits() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: outfitsData, isLoading: outfitsLoading } = useQuery<{ outfits: Outfit[] }>({
    queryKey: ['/api/outfits'],
  });

  const { data: garmentsData } = useQuery<{ garments: Garment[] }>({
    queryKey: ['/api/garments'],
  });

  const generateMutation = useMutation({
    mutationFn: () => apiRequest('/api/outfits/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ count: 3 }),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/outfits'] });
      toast({
        title: "Outfits generated!",
        description: "AI created new outfit suggestions for you",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Generation failed",
        description: error.message || "Could not generate outfits. Please try again.",
        variant: "destructive",
      });
    },
  });

  const favoriteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/outfits/${id}/favorite`, { method: 'POST' }).then(r => r.json()),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/outfits'] });
      const fav = data?.outfit?.favorite;
      toast({
        title: fav ? 'Added to Favorites' : 'Removed from Favorites',
        description: fav ? 'This outfit was added to your favorites.' : 'This outfit was removed from your favorites.',
      });
    },
    onError: (error: any) => {
      toast({ title: 'Favorite failed', description: error.message || 'Unable to toggle favorite', variant: 'destructive' });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/outfits/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/outfits'] });
      toast({
        title: "Outfit deleted",
        description: "Outfit removed from your collection",
      });
    },
  });

  const handleGenerate = () => {
    generateMutation.mutate();
  };

  const outfits = outfitsData?.outfits || [];
  const garments = garmentsData?.garments || [];

  const getOutfitItems = (garmentIds: string[]) => {
    return garmentIds.map(id => {
      const garment = garments.find(g => g.id === id);
      return garment ? {
        id: garment.id,
        imageUrl: garment.imageUrl,
        type: garment.type,
      } : null;
    }).filter((item): item is NonNullable<typeof item> => item !== null);
  };

  if (outfitsLoading) {
    return (
      <div className="min-h-screen gradient-mesh flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent mb-4"></div>
          <p className="text-muted-foreground">Loading outfit suggestions...</p>
        </div>
      </div>
    );
  }

  if (outfits.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6">
        <EmptyState
          title="No outfit suggestions yet"
          description="Upload some clothing items to your wardrobe first, then we'll generate personalized outfit combinations for you."
          actionLabel="Go to Upload"
          onAction={() => setLocation('/upload')}
        />
        {garments.length >= 2 && (
          <Button
            onClick={handleGenerate}
            disabled={generateMutation.isPending}
            className="premium-shadow-lg mt-6"
            size="lg"
            data-testid="button-generate-outfits"
          >
            <Sparkles className="h-5 w-5 mr-2" />
            {generateMutation.isPending ? 'Generating Outfits...' : 'Generate Outfit Suggestions'}
          </Button>
        )}
        {garments.length > 0 && garments.length < 2 && (
          <p className="text-muted-foreground mt-4">
            Upload at least {2 - garments.length} more item{2 - garments.length > 1 ? 's' : ''} to generate outfits
          </p>
        )}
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
            disabled={generateMutation.isPending || garments.length < 2}
            className="premium-shadow-lg"
            data-testid="button-generate-outfits"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            {generateMutation.isPending ? 'Generating...' : 'Generate New'}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {outfits.map((outfit) => (
            <OutfitCard
              key={outfit.id}
              outfit={{
                id: outfit.id,
                title: outfit.title,
                occasion: outfit.occasion,
                items: getOutfitItems(outfit.garmentIds),
                reasoning: outfit.reasoning,
                favorite: (outfit as any).favorite ?? 0,
              }}
              onSave={(id) => favoriteMutation.mutate(id)}
              onShuffle={(id) => deleteMutation.mutate(id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
