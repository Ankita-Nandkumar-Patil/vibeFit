'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Search, Sparkles, X } from 'lucide-react';

interface SearchBarProps {
  onSearch?: (query: string, isAISearch: boolean) => void;
  placeholder?: string;
}

export default function SearchBar({ 
  onSearch, 
  placeholder = "Search by vibe, occasion, or color..." 
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [isAIMode, setIsAIMode] = useState(true);
  const [isFocused, setIsFocused] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // Mock AI suggestions - in production, these would come from your AI backend
  const aiSuggestions = [
    'casual friday office look',
    'romantic dinner date',
    'weekend brunch vibes',
    'business professional',
    'cozy autumn aesthetic',
    'minimalist chic',
    'bold statement pieces',
    'vacation resort wear'
  ];

  useEffect(() => {
    if (query.length > 2 && isAIMode) {
      // Filter suggestions based on query
      const filtered = aiSuggestions.filter(s => 
        s.toLowerCase().includes(query.toLowerCase())
      );
      setSuggestions(filtered.slice(0, 4));
    } else {
      setSuggestions([]);
    }
  }, [query, isAIMode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch?.(query.trim(), isAIMode);
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
    onSearch?.(suggestion, isAIMode);
    setSuggestions([]);
    inputRef.current?.blur();
  };

  const clearSearch = () => {
    setQuery('');
    setSuggestions([]);
    inputRef.current?.focus();
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative">
          {/* AI Mode Toggle */}
          <button
            type="button"
            onClick={() => setIsAIMode(!isAIMode)}
            className={`absolute left-0 top-1/2 -translate-y-1/2 p-2 rounded-full transition-all ${
              isAIMode 
                ? 'text-[#1A1A1A] bg-[#F9F9F9]' 
                : 'text-[#999999] hover:text-[#1A1A1A]'
            }`}
            aria-label="Toggle AI search"
          >
            {isAIMode ? (
              <Sparkles className="w-5 h-5" />
            ) : (
              <Search className="w-5 h-5" />
            )}
          </button>

          {/* Search Input */}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            placeholder={placeholder}
            className="search-input pl-12 pr-12"
          />

          {/* Clear Button */}
          {query && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-[#999999] hover:text-[#1A1A1A] transition-colors"
              aria-label="Clear search"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* AI Mode Indicator */}
        {isAIMode && isFocused && (
          <div className="absolute -top-8 left-12 text-xs text-[#666666] flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            <span className="uppercase tracking-wider">AI-Powered Search</span>
          </div>
        )}
      </form>

      {/* Suggestions Dropdown */}
      {suggestions.length > 0 && isFocused && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-sm shadow-xl border border-[#E5E5E5] overflow-hidden z-20">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleSuggestionClick(suggestion)}
              className="w-full px-6 py-4 text-left hover:bg-[#F9F9F9] transition-colors flex items-center gap-3 group"
            >
              <Sparkles className="w-4 h-4 text-[#CCCCCC] group-hover:text-[#666666]" />
              <span className="text-sm">{suggestion}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}