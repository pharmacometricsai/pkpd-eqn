

import React from 'react';
import type { GlossaryItem } from '../types';
import { Category, Domain } from '../types';

interface GlossaryItemCardProps {
  item: GlossaryItem;
  isSelected: boolean;
  onSelect: () => void;
}

const categoryColors: { [key in Category]: string } = {
  [Category.EQUATION]: 'bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200',
  [Category.CONCEPT]: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
  [Category.HOW_TO]: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
  [Category.PARAMETER]: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
};

const domainColors: { [key in Domain]: string } = {
    [Domain.PHARMACOKINETICS]: 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200',
    [Domain.PHARMACODYNAMICS]: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    [Domain.PHARMACOLOGY]: 'bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-200',
    [Domain.MODELLING]: 'bg-slate-200 text-slate-800 dark:bg-slate-600 dark:text-slate-200',
};

export const GlossaryItemCard: React.FC<GlossaryItemCardProps> = ({ item, isSelected, onSelect }) => {
  const baseClasses = "group flex h-full flex-col justify-between rounded-lg border bg-white dark:bg-slate-800 p-5 shadow-sm transition-all duration-200 ease-in-out cursor-pointer";
  const selectedClasses = "border-sky-500 ring-2 ring-sky-500 ring-offset-2 dark:ring-offset-slate-900";
  const hoverClasses = "hover:border-sky-400 hover:shadow-md";

  return (
    <div 
      onClick={onSelect} 
      className={`${baseClasses} ${isSelected ? selectedClasses : 'border-slate-200 dark:border-slate-700'} ${hoverClasses}`}
    >
      <div>
        <div className="flex justify-between items-start">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400">{item.term}</h3>
        </div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-3">{item.definition}</p>
      </div>
      <div className="flex-grow flex flex-col justify-end mt-4">
        {item.equation && (
            <div className="text-sm font-mono text-slate-500 dark:text-slate-300 bg-slate-100 dark:bg-slate-700/50 p-2 rounded-md mb-4 overflow-x-auto">{`$${item.equation}$`}</div>
        )}
        <div className="flex flex-wrap items-center gap-2">
            <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${categoryColors[item.category]}`}>
                {item.category}
            </span>
            {item.domain && (
                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${domainColors[item.domain]}`}>
                    {item.domain}
                </span>
            )}
        </div>
      </div>
    </div>
  );
};