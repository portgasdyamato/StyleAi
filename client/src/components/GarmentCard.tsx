import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Heart, Trash2 } from "lucide-react";
import { useState } from "react";

export type Garment = {
  id: string;
  imageUrl: string;
  type: string;
  color: string;
  pattern: string;
  formality: string;
  favorite?: number;
  lastWornDate?: string;
};

type GarmentCardProps = {
  garment: Garment;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onFavorite?: (id: string) => void;
};

export function GarmentCard({ garment, onEdit, onDelete, onFavorite }: GarmentCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isFavorite, setIsFavorite] = useState(Boolean(garment.favorite));

  const handleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFavorite(!isFavorite);
    await onFavorite?.(garment.id);
  };

  return (
    <Card
      className="group relative overflow-hidden border-card-border hover-elevate cursor-pointer premium-shadow transition-all duration-300 hover:scale-[1.02] bg-card"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-testid={`card-garment-${garment.id}`}
    >
      <div className="relative">
        {/* Image Container */}
        <div className="aspect-square overflow-hidden rounded-t-lg">
          <img
            src={garment.imageUrl}
            alt={`${garment.color} ${garment.type}`}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>

        {/* Quick Actions - Always Visible */}
        <div className="absolute top-3 right-3 flex gap-2">
          <Button
            size="sm"
            variant={isFavorite ? "default" : "secondary"}
            className={`rounded-full h-9 w-9 p-0 shadow-lg backdrop-blur-sm border-2 transition-all duration-300 ${
              isFavorite 
                ? "bg-primary hover:bg-primary/90 border-primary" 
                : "bg-black/40 hover:bg-black/60 border-white/20 hover:border-white/40"
            }`}
            onClick={handleFavorite}
            data-testid={`button-favorite-${garment.id}`}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? "fill-white text-white" : "text-white"}`} />
          </Button>
        </div>

        {/* Type Badge */}
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge
            className="font-medium text-[0.9rem] px-3 py-1 shadow-lg backdrop-blur-sm bg-black/40 text-white border-2 border-white/20"
            variant="secondary"
            data-testid={`badge-type-${garment.id}`}
          >
            {garment.type}
          </Badge>
        </div>

        {/* Details Section - Always partially visible, more on hover */}
        <div 
          className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/90 to-transparent/0 px-4 pb-4 pt-16 transform transition-all duration-300 ${
            isHovered ? 'translate-y-0 opacity-100' : 'translate-y-1/3 opacity-95'
          }`}
        >
          {/* Garment Details */}
          <div className="text-white space-y-3 mb-4">
            <div className="flex items-center justify-between">
              <h3 
                className="text-lg font-semibold tracking-tight drop-shadow-md" 
                data-testid={`text-color-${garment.id}`}
                style={{ textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}
              >
                {garment.color} {garment.type}
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge 
                variant="outline" 
                className="bg-white/15 text-white border-white/30 backdrop-blur-sm shadow-sm px-2.5 py-0.5"
              >
                {garment.pattern}
              </Badge>
              <Badge 
                variant="outline" 
                className="bg-white/15 text-white border-white/30 backdrop-blur-sm shadow-sm px-2.5 py-0.5"
              >
                {garment.formality}
              </Badge>
            </div>
            {garment.lastWornDate && (
              <p 
                className="text-sm text-white/90"
                style={{ textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}
              >
                Last worn: {garment.lastWornDate}
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 mt-4">
            <Button
              size="sm"
              variant="secondary"
              className="flex-1 font-medium text-[0.9rem] px-3 py-1 shadow-lg backdrop-blur-sm bg-black/40 text-white border-2 border-white/20 hover:bg-black/60 hover:border-white/40 transition-all duration-300"
              onClick={() => onEdit?.(garment.id)}
              data-testid={`button-edit-${garment.id}`}
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit Details
            </Button>
            <Button
              size="sm"
              variant="destructive"
              className="px-3 bg-red-500/80 hover:bg-red-500 text-white shadow-lg border-2 border-white/20 hover:border-white/40 backdrop-blur-sm transition-all duration-300"
              onClick={() => onDelete?.(garment.id)}
              data-testid={`button-delete-${garment.id}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
