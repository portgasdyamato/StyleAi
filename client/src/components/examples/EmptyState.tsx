import { EmptyState } from '../EmptyState';

export default function EmptyStateExample() {
  return (
    <EmptyState
      title="Your wardrobe is empty"
      description="Start building your digital wardrobe by uploading photos of your clothing items. Our AI will automatically categorize them for you."
      actionLabel="Upload Your First Items"
      onAction={() => console.log('Navigate to upload')}
    />
  );
}
