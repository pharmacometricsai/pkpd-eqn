
import React from 'react';
import type { GlossaryItem } from '../types';
import { GlossaryItemCard } from './GlossaryItemCard';

interface GlossaryListProps {
  items: GlossaryItem[];
  selectedItem: GlossaryItem | null;
  onSelectItem: (item: GlossaryItem) => void;
}

export const GlossaryList: React.FC<GlossaryListProps> = ({ items, selectedItem, onSelectItem }) => {
  if (items.length === 0) {
    return (
        <div className="text-center py-12">
            <h3 className="text-lg font-semibold text-slate-700">No Results Found</h3>
            <p className="text-slate-500 mt-1">Try adjusting your search terms.</p>
        </div>
    );
  }
    
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {items.map(item => (
        <GlossaryItemCard 
          key={item.id} 
          item={item} 
          isSelected={selectedItem?.id === item.id}
          onSelect={() => onSelectItem(item)} 
        />
      ))}
    </div>
  );
};
