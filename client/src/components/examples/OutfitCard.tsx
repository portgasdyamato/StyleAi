import { OutfitCard } from '../OutfitCard';
import shirtImage from '@assets/generated_images/White_casual_shirt_sample_a3b45850.png';
import jeansImage from '@assets/generated_images/Navy_blue_jeans_sample_0d2fe1da.png';
import jacketImage from '@assets/generated_images/Black_leather_jacket_sample_636b4ac3.png';

export default function OutfitCardExample() {
  const sampleOutfit = {
    id: 'outfit-1',
    title: 'Casual Weekend',
    occasion: 'Casual',
    items: [
      { id: 'g1', imageUrl: shirtImage, type: 'Shirt' },
      { id: 'g2', imageUrl: jeansImage, type: 'Jeans' },
      { id: 'g3', imageUrl: jacketImage, type: 'Jacket' }
    ],
    reasoning: 'Classic white shirt and navy jeans create a timeless casual look. The black leather jacket adds edge and structure while maintaining the relaxed vibe perfect for weekend outings.'
  };

  return (
    <div className="p-8 max-w-md mx-auto">
      <OutfitCard
        outfit={sampleOutfit}
        onSave={(id) => console.log('Save outfit:', id)}
        onShuffle={(id) => console.log('Shuffle outfit:', id)}
      />
    </div>
  );
}
