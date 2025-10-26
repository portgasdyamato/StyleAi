import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";
import { useState } from "react";

export type Garment = {
  id: string;
  imageUrl: string;
  type: string;
  color: string;
  pattern: string;
  formality: string;
  lastWornDate?: string;
};

type GarmentCardProps = {
  garment: Garment;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
};

export function GarmentCard({ garment, onEdit, onDelete }: GarmentCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Card
      className="group relative overflow-hidden border-card-border hover-elevate cursor-pointer premium-shadow transition-all duration-300 hover:scale-[1.02]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-testid={`card-garment-${garment.id}`}
    >
      <div className="aspect-square relative">
        <img
          src={garment.imageUrl}
          alt={`${garment.color} ${garment.type}`}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <Badge
          className="absolute top-2 left-2 text-xs"
          variant="secondary"
          data-testid={`badge-type-${garment.id}`}
        >
          {garment.type}
        </Badge>
        {isHovered && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex flex-col justify-end p-4 gap-2">
            <div className="text-white space-y-1">
              <p className="text-sm font-medium" data-testid={`text-color-${garment.id}`}>
                {garment.color}
              </p>
              <p className="text-xs text-white/80">
                {garment.pattern} • {garment.formality}
              </p>
              {garment.lastWornDate && (
                <p className="text-xs text-white/60">
                  Last worn: {garment.lastWornDate}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                className="flex-1"
                onClick={() => onEdit?.(garment.id)}
                data-testid={`button-edit-${garment.id}`}
              >
                <Edit className="h-3 w-3 mr-1" />
                Edit
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => onDelete?.(garment.id)}
                data-testid={`button-delete-${garment.id}`}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
