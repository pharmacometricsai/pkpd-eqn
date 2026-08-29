// Import necessary types and React hooks
import type { GlossaryItem } from '../types';
import { Category, Domain } from '../types';
import React, { useEffect, useState } from 'react';

// Utility function to convert string to title case
function toTitleCase(str: string): string {
  return str.replace(
    /\w\S*/g,
    text => text.charAt(0).toUpperCase() + text.substring(1).toLowerCase()
  );
}

// Variable to store potential error messages
export let error: string | null = null;

// Fetch and transform glossary data from API
export const fetchGlossaryData = async (): Promise<GlossaryItem[]> => {
  try {
    const response = await fetch('https://resource.pharmacometrics.ai/data.php');
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Transform API data to match GlossaryItem interface
    const transformedData: GlossaryItem[] = data.map((item: any) => ({
      id: item.id,
      term: item.term,
      category: toTitleCase(item.category),
      domain: toTitleCase(item.domain),
      definition: item.definition,
      details: item.details,
      equation: item.equation,
      calculatorComponent: item.calculator_component,
      visualizationComponent: item.visualization_component,
      relatedIds: item.related_ids || [],
      clinicalRelevance: item.clinical_relevance,
      quiz: item.quiz || null,
      codeSnippets: item.codeSnippets || null
    }));
    console.log(transformedData)
    return transformedData;
  } catch (err) {
    error = err instanceof Error ? err.message : 'An unknown error occurred';
    console.error('Error fetching glossary data:', error);
    return [];
  }
};

// Store transformed glossary data
export const glossaryData: GlossaryItem[] = await fetchGlossaryData();

// Filter glossary data based on search term, category, and domain
export const getFilteredData = (
  searchTerm: string,
  selectedCategory: string,
  selectedDomain: string
): GlossaryItem[] => {
  if (!glossaryData) return [];
  
  return glossaryData.filter(item => {
    const matchesSearch = item.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.definition.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchesDomain = selectedDomain === 'ALL' || item.domain === selectedDomain;
    
    return matchesSearch && matchesCategory && matchesDomain;
  });
};