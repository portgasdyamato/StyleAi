import { useState } from "react";
import { GarmentCard } from "@/components/GarmentCard";
import { FilterBar } from "@/components/FilterBar";
import { EmptyState } from "@/components/EmptyState";
import { useLocation } from "wouter";
import shirtImage from '@assets/generated_images/White_casual_shirt_sample_a3b45850.png';
import jeansImage from '@assets/generated_images/Navy_blue_jeans_sample_0d2fe1da.png';
import jacketImage from '@assets/generated_images/Black_leather_jacket_sample_636b4ac3.png';
import dressImage from '@assets/generated_images/Red_summer_dress_sample_8db51ac2.png';
import blazerImage from '@assets/generated_images/Gray_formal_blazer_sample_f5297174.png';
import pantsImage from '@assets/generated_images/Beige_khaki_pants_sample_7b5515f0.png';

//todo: remove mock functionality
const mockGarments = [
  {
    id: 'g1',
    imageUrl: shirtImage,
    type: 'Top',
    color: 'White',
    pattern: 'Solid',
    formality: 'Casual',
    lastWornDate: '2025-10-20'
  },
  {
    id: 'g2',
    imageUrl: jeansImage,
    type: 'Bottom',
    color: 'Navy Blue',
    pattern: 'Solid',
    formality: 'Casual',
    lastWornDate: '2025-10-15'
  },
  {
    id: 'g3',
    imageUrl: jacketImage,
    type: 'Outerwear',
    color: 'Black',
    pattern: 'Solid',
    formality: 'Casual',
  },
  {
    id: 'g4',
    imageUrl: dressImage,
    type: 'Dress',
    color: 'Red',
    pattern: 'Solid',
    formality: 'Formal',
  },
  {
    id: 'g5',
    imageUrl: blazerImage,
    type: 'Outerwear',
    color: 'Gray',
    pattern: 'Solid',
    formality: 'Formal',
    lastWornDate: '2025-10-18'
  },
  {
    id: 'g6',
    imageUrl: pantsImage,
    type: 'Bottom',
    color: 'Beige',
    pattern: 'Solid',
    formality: 'Smart Casual',
  },
];

export default function Wardrobe() {
  const [, setLocation] = useLocation();
  const [activeFilter, setActiveFilter] = useState('all');
  const [garments, setGarments] = useState(mockGarments);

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
    console.log('Delete garment:', id);
    setGarments(garments.filter(g => g.id !== id));
  };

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
              garment={garment}
              onEdit={(id) => console.log('Edit garment:', id)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
