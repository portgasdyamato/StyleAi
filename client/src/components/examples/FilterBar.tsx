import { FilterBar } from '../FilterBar';
import { useState } from 'react';

export default function FilterBarExample() {
  const [activeFilter, setActiveFilter] = useState('all');
  
  const categories = [
    { id: 'all', label: 'All Items', count: 24 },
    { id: 'tops', label: 'Tops', count: 8 },
    { id: 'bottoms', label: 'Bottoms', count: 6 },
    { id: 'dresses', label: 'Dresses', count: 4 },
    { id: 'outerwear', label: 'Outerwear', count: 3 },
    { id: 'shoes', label: 'Shoes', count: 2 },
    { id: 'accessories', label: 'Accessories', count: 1 },
  ];

  return (
    <FilterBar
      categories={categories}
      activeFilter={activeFilter}
      onFilterChange={setActiveFilter}
    />
  );
}
