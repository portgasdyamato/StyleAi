import { useState } from "react";
import { GarmentCard } from "@/components/GarmentCard";
import { FilterBar } from "@/components/FilterBar";
import { EmptyState } from "@/components/EmptyState";
import { EditGarmentDialog } from "@/components/EditGarmentDialog";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Garment } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function Wardrobe() {
  const [, setLocation] = useLocation();
  const [activeFilter, setActiveFilter] = useState('all');
  const [editingGarment, setEditingGarment] = useState<Garment | null>(null);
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

  const editMutation = useMutation({
    mutationFn: (garment: Partial<Garment>) => 
      apiRequest(`/api/garments/${garment.id}`, { 
        method: 'PATCH',
        body: JSON.stringify(garment)
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/garments'] });
      toast({
        title: "Changes saved",
        description: "Garment details have been updated",
      });
    },
  });

  const favoriteMutation = useMutation({
    mutationFn: (id: string) => 
      apiRequest(`/api/garments/${id}/favorite`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/garments'] });
      toast({
        title: "Favorites updated",
        description: "Your favorites have been updated",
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
      <div className="min-h-screen gradient-mesh">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="mb-8">
            <div className="h-12 w-64 bg-muted/20 rounded-lg animate-pulse mb-2" />
            <div className="h-6 w-96 bg-muted/20 rounded-lg animate-pulse" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="aspect-[3/4] rounded-xl bg-muted/20 animate-pulse" />
            ))}
          </div>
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

  const handleEdit = (id: string) => {
    const garment = garments.find(g => g.id === id);
    if (garment) {
      setEditingGarment(garment);
    }
  };

  return (
    <div className="min-h-screen gradient-mesh">
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-lg border-b">
        <FilterBar
          categories={categories}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
        />
      </div>

      {editingGarment && (
        <EditGarmentDialog
          garment={editingGarment}
          open={true}
          onOpenChange={(open) => {
            if (!open) setEditingGarment(null);
          }}
          onSave={(garment) => {
            editMutation.mutate(garment);
          }}
        />
      )}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-12">
          <h1 className="text-4xl font-serif font-bold mb-3 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">My Wardrobe</h1>
          <p className="text-muted-foreground text-lg">Your digital closet, organized and accessible</p>
        </div>
        <div 
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 transition-all duration-300"
          style={{
            '--stagger-delay': '50ms',
          } as React.CSSProperties}
        >
          {filteredGarments.map((garment, index) => (
            <div 
              key={garment.id}
              className="transition-all duration-500 transform hover:-translate-y-1"
              style={{
                animationDelay: `calc(var(--stagger-delay) * ${index})`,
              }}
            >
              <GarmentCard
                garment={{
                  id: garment.id,
                  imageUrl: garment.imageUrl,
                  type: garment.type,
                  color: garment.color,
                  pattern: garment.pattern,
                  formality: garment.formality,
                  favorite: garment.favorite,
                  lastWornDate: garment.lastWornDate ? new Date(garment.lastWornDate).toLocaleDateString() : undefined,
                }}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onFavorite={(id) => favoriteMutation.mutate(id)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
