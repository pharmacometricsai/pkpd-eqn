import React, { useState, useMemo, useEffect } from 'react';
import { glossaryData } from '../data/glossaryData';
import type { GlossaryItem, Settings } from '../types';
import { SearchBar } from '../components/SearchBar';
import { GlossaryList } from '../components/GlossaryList';
import { ArrowLongLeftIcon, ArrowLongRightIcon } from '../components/Icons';

// Extend the Window interface to include MathJax
declare global {
    interface Window {
      MathJax: any;
    }
}

interface GlossaryPageProps {
    selectedItem: GlossaryItem | null;
    onSelectItem: (item: GlossaryItem) => void;
    settings: Settings;
}

export const GlossaryPage: React.FC<GlossaryPageProps> = ({ selectedItem, onSelectItem, settings }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);

    const processedGlossary = useMemo(() => {
        // 1. Filter
        const filtered = glossaryData.filter(item =>
          item.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.definition.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.category.toLowerCase().includes(searchTerm.toLowerCase())
        );

        // 2. Sort
        const sorted = [...filtered].sort((a, b) => {
            if (settings.sortOrder === 'asc') return a.term.localeCompare(b.term);
            if (settings.sortOrder === 'desc') return b.term.localeCompare(a.term);
            // 'category' sorting
            if (a.category !== b.category) {
                return a.category.localeCompare(b.category);
            }
            return a.term.localeCompare(b.term); // then by term
        });

        return sorted;
      }, [searchTerm, settings.sortOrder]);
      
      // 3. Paginate
    const totalPages = Math.ceil(processedGlossary.length / settings.itemsPerPage);
    const paginatedGlossary = useMemo(() => {
        const startIndex = (currentPage - 1) * settings.itemsPerPage;
        const endIndex = startIndex + settings.itemsPerPage;
        return processedGlossary.slice(startIndex, endIndex);
    }, [currentPage, settings.itemsPerPage, processedGlossary]);

    // Reset to page 1 if search or settings change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, settings.itemsPerPage, settings.sortOrder]);
    
    // Typeset math when items change
    useEffect(() => {
        if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
            window.MathJax.typesetPromise();
        }
    }, [paginatedGlossary]);

    const handleNextPage = () => {
        setCurrentPage(prev => Math.min(prev + 1, totalPages));
    };
    const handlePrevPage = () => {
        setCurrentPage(prev => Math.max(prev - 1, 1));
    };

    return (
        <div className="flex flex-col h-full">
            <header className="mb-8">
                <h1 className="text-4xl font-bold text-slate-800 dark:text-slate-100 tracking-tight mb-2">Clinical Pharmacology and Pharmacometrics Resource</h1>
                <p className="text-slate-500 dark:text-slate-400 text-lg">
                    Your interactive toolkit for PK concepts, equations, and analysis.
                </p>
            </header>

            <div className="mb-6">
                <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
            </div>

            <div className="flex-1 overflow-y-auto pr-2">
                <GlossaryList
                    items={paginatedGlossary}
                    selectedItem={selectedItem}
                    onSelectItem={onSelectItem}
                />
            </div>
            
            {totalPages > 1 && (
                <footer className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <button onClick={handlePrevPage} disabled={currentPage === 1} className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-700">
                        <ArrowLongLeftIcon className="w-5 h-5"/>
                        Previous
                    </button>
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                        Page {currentPage} of {totalPages}
                    </span>
                    <button onClick={handleNextPage} disabled={currentPage === totalPages} className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-700">
                        Next
                        <ArrowLongRightIcon className="w-5 h-5"/>
                    </button>
                </footer>
            )}
        </div>
    );
};