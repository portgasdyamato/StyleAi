import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Filter } from "lucide-react";
import { useState } from "react";

type FilterCategory = {
  id: string;
  label: string;
  count: number;
};

type FilterBarProps = {
  categories: FilterCategory[];
  activeFilter: string;
  onFilterChange: (filterId: string) => void;
};

export function FilterBar({ categories, activeFilter, onFilterChange }: FilterBarProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
    <div className="sticky top-0 z-10 bg-background border-b border-border p-4">
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((category) => (
          <Button
            key={category.id}
            variant={activeFilter === category.id ? "default" : "secondary"}
            size="sm"
            onClick={() => onFilterChange(category.id)}
            className="flex-shrink-0"
            data-testid={`button-filter-${category.id}`}
          >
            {category.label}
            <Badge variant="secondary" className="ml-2 text-xs no-default-active-elevate">
              {category.count}
            </Badge>
          </Button>
        ))}
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex-shrink-0 ml-auto"
          data-testid="button-advanced-filters"
        >
          <Filter className="h-4 w-4 mr-1" />
          More Filters
        </Button>
      </div>
      {showAdvanced && (
        <div className="mt-4 p-4 bg-card rounded-md border border-card-border">
          <p className="text-sm text-muted-foreground">
            Advanced filters coming soon...
          </p>
        </div>
      )}
    </div>
  );
}
