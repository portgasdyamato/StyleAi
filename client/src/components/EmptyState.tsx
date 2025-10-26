import { Button } from "@/components/ui/button";
import emptyIllustration from '@assets/generated_images/Empty_wardrobe_illustration_b8b32a73.png';

type EmptyStateProps = {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      <img
        src={emptyIllustration}
        alt="Empty state"
        className="w-32 h-32 mb-6 opacity-50"
      />
      <h3 className="text-xl font-serif font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground mb-6 max-w-md">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} data-testid="button-empty-action">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
