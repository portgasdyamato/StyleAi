import { useState } from "react";
import { GarmentCard } from "@/components/GarmentCard";
import { FilterBar } from "@/components/FilterBar";
import { EmptyState } from "@/components/EmptyState";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Garment } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function Wardrobe() {
  const [, setLocation] = useLocation();
  const [activeFilter, setActiveFilter] = useState('all');
  const { toast } = useToast();

  const { data, isLoading } = useQuery<{ garments: Garment[] }>({
    queryKey: ['/api/garments'],
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/garments/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/garments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      toast({
        title: "Garment deleted",
        description: "Item removed from your wardrobe",
      });
    },
  });

  const garments = data?.garments || [];

  const categories = [
    { id: 'all', label: 'All Items', count: garments.length },
    { id: 'tops', label: 'Tops', count: garments.filter(g => g.type === 'Top').length },
    { id: 'bottoms', label: 'Bottoms', count: garments.filter(g => g.type === 'Bottom').length },
    { id: 'dresses', label: 'Dresses', count: garments.filter(g => g.type === 'Dress').length },
    { id: 'outerwear', label: 'Outerwear', count: garments.filter(g => g.type === 'Outerwear').length },
  ];

  const filteredGarments = activeFilter === 'all'
    ? garments
    : garments.filter(g => g.type.toLowerCase() === activeFilter.slice(0, -1).toLowerCase() || 
                           (activeFilter === 'tops' && g.type === 'Top') ||
                           (activeFilter === 'bottoms' && g.type === 'Bottom') ||
                           (activeFilter === 'outerwear' && g.type === 'Outerwear') ||
                           (activeFilter === 'dresses' && g.type === 'Dress'));

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen gradient-mesh flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent mb-4"></div>
          <p className="text-muted-foreground">Loading your wardrobe...</p>
        </div>
      </div>
    );
  }

  if (garments.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <EmptyState
          title="Your wardrobe is empty"
          description="Start building your digital wardrobe by uploading photos of your clothing items. Our AI will automatically categorize them for you."
          actionLabel="Upload Your First Items"
          onAction={() => setLocation('/upload')}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-mesh">
      <FilterBar
        categories={categories}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
      />
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold mb-2">My Wardrobe</h1>
          <p className="text-muted-foreground">Your digital closet, organized and accessible</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredGarments.map((garment) => (
            <GarmentCard
              key={garment.id}
              garment={{
                id: garment.id,
                imageUrl: garment.imageUrl,
                type: garment.type,
                color: garment.color,
                pattern: garment.pattern,
                formality: garment.formality,
                lastWornDate: garment.lastWornDate ? new Date(garment.lastWornDate).toLocaleDateString() : undefined,
              }}
              onEdit={(id) => console.log('Edit garment:', id)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
