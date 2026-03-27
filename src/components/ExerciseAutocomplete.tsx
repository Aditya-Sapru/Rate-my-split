// src/components/ExerciseAutocomplete.tsx
import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import type { Exercise } from '../types';
import { exerciseList } from '../data/exerciseMap';
import { searchExercises } from '../utils/search';

interface Props {
  existingExercises: Exercise[];
  onSelect: (exercise: Exercise) => void;
}

function highlightMatch(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-indigo-500/30 text-indigo-300 rounded px-0.5">
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}

export const ExerciseAutocomplete: React.FC<Props> = ({ existingExercises, onSelect }) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const results = useMemo(
    () => searchExercises(query, exerciseList),
    [query]
  );

  // Reset highlighted index when query changes
  useEffect(() => {
    setHighlightedIdx(0);
  }, [query]);

  // Scroll highlighted item into view
  useEffect(() => {
    if (listRef.current) {
      const item = listRef.current.children[highlightedIdx] as HTMLElement | undefined;
      item?.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightedIdx]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setQuery(e.target.value);
    setIsOpen(true);
  }

  function handleSelect(exercise: Exercise) {
    // Prevent duplicates
    if (existingExercises.some(ex => ex.id === exercise.id)) return;
    onSelect(exercise);
    setQuery('');
    setIsOpen(false);
    inputRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen || results.length === 0) {
      if (e.key === 'Escape') {
        setQuery('');
        setIsOpen(false);
      }
      return;
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIdx(i => Math.min(i + 1, results.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIdx(i => Math.max(i - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (results[highlightedIdx]) handleSelect(results[highlightedIdx]);
        break;
      case 'Escape':
        setIsOpen(false);
        setQuery('');
        break;
    }
  }

  function clearQuery() {
    setQuery('');
    setIsOpen(false);
    inputRef.current?.focus();
  }

  return (
    <div ref={containerRef} className="relative">
      {/* Input */}
      <div className="flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-2.5 ring-1 ring-gray-700 focus-within:ring-indigo-500 transition-all">
        <Search size={15} className="text-gray-500 flex-shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => query && setIsOpen(true)}
          placeholder="Search exercises…"
          className="flex-1 bg-transparent text-sm text-gray-200 outline-none placeholder:text-gray-600"
          autoComplete="off"
        />
        {query && (
          <button
            onMouseDown={(e) => { e.preventDefault(); clearQuery(); }}
            className="text-gray-600 hover:text-gray-400 transition-colors"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && query.trim() && (
        <div className="absolute z-50 mt-1.5 w-full bg-gray-900 border border-gray-700 rounded-xl shadow-2xl shadow-black/50 overflow-hidden">
          {results.length === 0 ? (
            <div className="px-4 py-3 text-sm text-gray-500 italic">
              No matching exercises found
            </div>
          ) : (
            <ul ref={listRef} className="max-h-72 overflow-y-auto py-1">
              {results.map((ex, idx) => {
                const isDuplicate = existingExercises.some(e => e.id === ex.id);
                const isHighlighted = idx === highlightedIdx;
                return (
                  <li key={ex.id}>
                    <button
                      onMouseDown={(e) => { e.preventDefault(); if (!isDuplicate) handleSelect(ex); }}
                      onMouseEnter={() => setHighlightedIdx(idx)}
                      disabled={isDuplicate}
                      className={`
                        w-full text-left px-4 py-2.5 flex items-center justify-between gap-3 transition-colors
                        ${isHighlighted && !isDuplicate ? 'bg-indigo-600/20' : ''}
                        ${isDuplicate ? 'opacity-40 cursor-not-allowed' : 'hover:bg-gray-800 cursor-pointer'}
                      `}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-200 truncate">
                          {highlightMatch(ex.name, query)}
                          {isDuplicate && (
                            <span className="ml-2 text-xs text-gray-500">(added)</span>
                          )}
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5 capitalize truncate">
                          P: {ex.muscles.primary.join(', ')} 
                          {ex.muscles.secondary.length > 0 && ` | S: ${ex.muscles.secondary.join(', ')}`}
                          <span className="ml-2 text-indigo-400">[{ex.pattern.replace('_', ' ')}]</span>
                        </div>
                      </div>
                      <span className={`
                        flex-shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full
                        ${ex.type === 'compound'
                          ? 'bg-blue-500/15 text-blue-400 ring-1 ring-blue-500/30'
                          : 'bg-purple-500/15 text-purple-400 ring-1 ring-purple-500/30'}
                      `}>
                        {ex.type === 'compound' ? 'Compound' : 'Isolation'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="px-3 py-1.5 border-t border-gray-800 flex items-center gap-3 text-xs text-gray-600">
            <span>↑↓ navigate</span>
            <span>↵ select</span>
            <span>Esc close</span>
          </div>
        </div>
      )}
    </div>
  );
};
