import { useEffect, useState } from "react";
import { OutfitCard } from "@/components/OutfitCard";
import { GarmentCard } from "@/components/GarmentCard";
import { EmptyState } from "@/components/EmptyState";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Outfit } from "@/components/OutfitCard";
import type { Garment } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Heart, Shirt, Sparkles } from "lucide-react";

export default function Favorites() {
  const { toast } = useToast();

  const { data: outfitsData } = useQuery<{ outfits: any[] }>({ queryKey: ['/api/outfits'] });
  const { data: garmentsData } = useQuery<{ garments: Garment[] }>({ queryKey: ['/api/garments'] });

  const outfits = outfitsData?.outfits || [];
  const garments = garmentsData?.garments || [];

  const favoriteOnly = outfits.filter((o: any) => o.favorite);

  const favoriteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/outfits/${id}/favorite`, { method: 'POST' }).then(r => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/outfits'] });
      toast({ title: 'Favorites updated' });
    },
    onError: (error: any) => {
      toast({ title: 'Favorite failed', description: error.message || 'Unable to toggle favorite', variant: 'destructive' });
    }
  });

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

  const favoriteGarments = garments.filter(g => g.favorite);

  if (favoriteOnly.length === 0 && favoriteGarments.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <EmptyState
          title="No favorites yet"
          description="Tap the heart on any item or outfit to save it here for quick access."
          actionLabel="Browse outfits"
          onAction={() => (location.href = "/outfits")}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-mesh">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-serif font-bold mb-2">Favorites</h1>
            <p className="text-lg text-muted-foreground">Your saved items and outfits</p>
          </div>
        </div>

        <Tabs defaultValue="outfits" className="mb-8">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="outfits" className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Outfits ({favoriteOnly.length})
            </TabsTrigger>
            <TabsTrigger value="garments" className="flex items-center gap-2">
              <Shirt className="h-4 w-4" />
              Garments ({favoriteGarments.length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="outfits" className="mt-6">
            {favoriteOnly.length === 0 ? (
              <EmptyState
                title="No favorite outfits"
                description="Tap the heart on any outfit to save it here."
                actionLabel="Browse outfits"
                onAction={() => (location.href = "/outfits")}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {favoriteOnly.map((outfit: any) => (
                  <OutfitCard
                    key={outfit.id}
                    outfit={{
                      id: outfit.id,
                      title: outfit.title,
                      occasion: outfit.occasion,
                      items: getOutfitItems(outfit.garmentIds),
                      reasoning: outfit.reasoning,
                      favorite: outfit.favorite ?? 0,
                    }}
                    onSave={(id) => favoriteMutation.mutate(id)}
                    onShuffle={() => {}}
                  />
                ))}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="garments" className="mt-6">
            {favoriteGarments.length === 0 ? (
              <EmptyState
                title="No favorite garments"
                description="Tap the heart on any garment to save it here."
                actionLabel="Browse wardrobe"
                onAction={() => (location.href = "/wardrobe")}
              />
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {favoriteGarments.map((garment) => (
                  <GarmentCard
                    key={garment.id}
                    garment={{
                      ...garment,
                      lastWornDate: garment.lastWornDate?.toISOString(),
                    }}
                    onFavorite={async (id: string) => {
                      await apiRequest(`/api/garments/${id}/favorite`, { method: 'POST' });
                      queryClient.invalidateQueries({ queryKey: ['/api/garments'] });
                    }}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
