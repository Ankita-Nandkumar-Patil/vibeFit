'use client';

import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, TrendingUp, Sun, Cloud, Snowflake } from 'lucide-react';

interface StyleSuggestionsProps {
  wardrobeCount?: number;
}

interface Suggestion {
  id: string;
  title: string;
  description: string;
  items: string[];
  icon: React.ReactNode;
}

export default function StyleSuggestions({ wardrobeCount = 0 }: StyleSuggestionsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Mock AI suggestions - in production, these would be generated based on wardrobe analysis
  const suggestions: Suggestion[] = [
    {
      id: '1',
      title: 'Trending This Week',
      description: 'Oversized blazers are having a moment. Try pairing yours with fitted bottoms.',
      items: ['Navy Blazer', 'Black Trousers', 'White Tee'],
      icon: <TrendingUp className="w-4 h-4" />
    },
    {
      id: '2',
      title: 'Weather-Based',
      description: 'Perfect for today\'s sunny weather - light layers and breathable fabrics.',
      items: ['Linen Shirt', 'Cotton Shorts', 'Canvas Sneakers'],
      icon: <Sun className="w-4 h-4" />
    },
    {
      id: '3',
      title: 'Occasion: Work Meeting',
      description: 'Professional yet modern. Mix structured pieces with contemporary details.',
      items: ['Silk Blouse', 'Pencil Skirt', 'Pointed Heels'],
      icon: <Sparkles className="w-4 h-4" />
    },
  ];

  const getSeasonIcon = () => {
    // Only calculate season on client side to avoid hydration mismatch
    if (!isMounted) {
      return <Sun className="w-4 h-4" />; // Default icon during SSR
    }
    
    const month = new Date().getMonth();
    if (month >= 2 && month <= 4) return <Sun className="w-4 h-4" />;
    if (month >= 5 && month <= 7) return <Sun className="w-4 h-4" />;
    if (month >= 8 && month <= 10) return <Cloud className="w-4 h-4" />;
    return <Snowflake className="w-4 h-4" />;
  };

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed right-0 top-1/2 -translate-y-1/2 z-20 bg-white shadow-lg rounded-l-sm p-3 transition-all duration-300 ${
          isOpen ? 'translate-x-80' : ''
        }`}
        aria-label="Toggle style suggestions"
      >
        <div className="flex items-center gap-2">
          {isOpen ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <>
              <ChevronLeft className="w-5 h-5" />
              <Sparkles className="w-5 h-5" />
            </>
          )}
        </div>
      </button>

      {/* Sidebar Panel */}
      <div
        className={`sidebar-panel ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-[#E5E5E5]">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5" />
              <h2 className="text-lg">Style Intelligence</h2>
            </div>
            <p className="text-xs text-[#666666] uppercase tracking-wider">
              Personalized for your {wardrobeCount} pieces
            </p>
          </div>

          {/* Suggestions */}
          <div className="flex-1 overflow-y-auto">
            {wardrobeCount === 0 ? (
              <div className="p-6 text-center text-[#666666]">
                <Sparkles className="w-12 h-12 mx-auto mb-4 text-[#CCCCCC]" />
                <p className="text-sm">
                  Add items to your wardrobe to receive personalized styling suggestions
                </p>
              </div>
            ) : (
              <div className="p-6 space-y-6">
                {suggestions.map((suggestion) => (
                  <div
                    key={suggestion.id}
                    className="border border-[#E5E5E5] rounded-sm p-4 hover:border-[#999999] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className="p-2 bg-[#F9F9F9] rounded-full group-hover:bg-[#1A1A1A] group-hover:text-white transition-colors">
                        {suggestion.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-sm font-medium mb-1">{suggestion.title}</h3>
                        <p className="text-xs text-[#666666] leading-relaxed">
                          {suggestion.description}
                        </p>
                      </div>
                    </div>

                    {suggestion.items.length > 0 && (
                      <div className="pl-11">
                        <div className="flex flex-wrap gap-1">
                          {suggestion.items.map((item, index) => (
                            <span
                              key={index}
                              className="text-[10px] uppercase tracking-wider text-[#999999]"
                            >
                              {item}
                              {index < suggestion.items.length - 1 && ' +'}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {/* Season Tips */}
                <div className="mt-8 p-4 bg-[#F9F9F9] rounded-sm">
                  <div className="flex items-center gap-2 mb-3">
                    {getSeasonIcon()}
                    <h3 className="text-sm font-medium">Seasonal Tip</h3>
                  </div>
                  <p className="text-xs text-[#666666] leading-relaxed">
                    Layer lightweight pieces for versatile looks that transition from day to evening.
                    Your wardrobe has great foundational pieces for this approach.
                  </p>
                </div>

                {/* Style Score */}
                <div className="mt-6 text-center">
                  <div className="inline-flex flex-col items-center">
                    <span className="text-3xl font-light">87</span>
                    <span className="text-xs uppercase tracking-wider text-[#666666]">
                      Style Score
                    </span>
                  </div>
                  <p className="text-xs text-[#999999] mt-2">
                    Based on versatility and cohesion
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-[#E5E5E5]">
            <button className="w-full btn-secondary text-xs">
              Get Full Analysis
            </button>
          </div>
        </div>
      </div>
    </>
  );
}