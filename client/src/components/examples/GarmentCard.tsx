import { GarmentCard } from '../GarmentCard';
import jeansImage from '@assets/generated_images/Navy_blue_jeans_sample_0d2fe1da.png';

export default function GarmentCardExample() {
  const sampleGarment = {
    id: 'G001',
    imageUrl: jeansImage,
    type: 'Bottom',
    color: 'Navy Blue',
    pattern: 'Solid',
    formality: 'Casual',
    lastWornDate: '2025-10-15'
  };

  return (
    <div className="p-8 max-w-xs">
      <GarmentCard
        garment={sampleGarment}
        onEdit={(id) => console.log('Edit garment:', id)}
        onDelete={(id) => console.log('Delete garment:', id)}
      />
    </div>
  );
}
