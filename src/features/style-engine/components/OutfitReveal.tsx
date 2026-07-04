'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, RotateCcw } from 'lucide-react';
import type { OutfitRecommendation } from '../types';
import { getWardrobeMatch } from "../../../helpers/uiHelpers"

interface OutfitRevealProps {
  recommendation: OutfitRecommendation;
  onReset: () => void;
}

export default function OutfitReveal({ recommendation, onReset }: OutfitRevealProps) {
  const [activeItemIndex, setActiveItemIndex] = useState(0);
  const activeItem = recommendation.items[activeItemIndex];
  const wardrobeMatch = getWardrobeMatch(activeItem.similarity);
  
  const handlePrevious = () => {
    setActiveItemIndex((prev) => 
      prev === 0 ? recommendation.items.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveItemIndex((prev) => 
      prev === recommendation.items.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <div className="w-full max-w-6xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="text-center mb-12 space-y-4">
        <div className="flex items-center justify-center gap-2 text-xs uppercase tracking-[0.3em] text-[#666666]">
          <Sparkles className="w-4 h-4" />
          <span>Your Curated Look</span>
        </div>
        <h1 className="font-playfair text-4xl md:text-5xl font-light text-[#1A1A1A]">
          {recommendation.outfit_name}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
        {/* Hero Image Section */}
        <div className="relative group">
          <div className="aspect-[3/4] bg-[#F9F9F9] rounded-sm overflow-hidden">
            <img
              src={activeItem.image_url}
              alt={activeItem.name || "Recommended item"}
              className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-105"
            />
          </div>

          {/* Item Navigation (if multiple items) */}
          {recommendation.items.length > 1 && (
            <>
              <button
                onClick={handlePrevious}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/90 backdrop-blur-sm 
                         rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300
                         hover:bg-white hover:shadow-xl"
                aria-label="Previous item"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={handleNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/90 backdrop-blur-sm 
                         rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300
                         hover:bg-white hover:shadow-xl"
                aria-label="Next item"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Item Details Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/70 via-black/20 to-transparent">
            <div className="text-white space-y-3">
              {activeItem.name && (
                <h3 className="text-xl font-light">{activeItem.name}</h3>
              )}

              <div className="flex items-center gap-4 text-sm opacity-90">
                {activeItem.brand && <span>{activeItem.brand}</span>}

                {activeItem.color && <span>• {activeItem.color}</span>}
              </div>

              {wardrobeMatch && (
                <div
                  className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium tracking-wide ${wardrobeMatch.color}`}
                >
                  {wardrobeMatch.label}
                  {activeItem.similarity && activeItem.similarity >= 30 &&
                    ` • ${Math.round(activeItem.similarity)}%`}
                </div>
              )}
            </div>
          </div>

          {/* Item Indicators */}
          {recommendation.items.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {recommendation.items.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setActiveItemIndex(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    index === activeItemIndex
                      ? "w-8 bg-white"
                      : "bg-white/50 hover:bg-white/75"
                  }`}
                  aria-label={`View item ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Magazine-style Editorial */}
        <div className="space-y-8 flex flex-col justify-center">
          {/* Styling Tips - Magazine Typography */}
          <div className="space-y-6">
            <h2 className="text-xs uppercase tracking-[0.3em] text-[#666666]">
              Stylist Notes
            </h2>
            <p className="font-playfair text-xl md:text-2xl leading-relaxed text-[#1A1A1A]">
              {recommendation.styling_tips}
            </p>
          </div>

          {/* Metadata Tags */}
          <div className="space-y-4">
            {(recommendation.occasion || recommendation.season) && (
              <div className="flex flex-wrap gap-2">
                {recommendation.occasion && (
                  <span
                    className="inline-flex items-center px-3 py-1 text-xs uppercase tracking-wider 
                                 border border-[#E5E5E5] text-[#666666]"
                  >
                    {recommendation.occasion}
                  </span>
                )}
                {recommendation.season && (
                  <span
                    className="inline-flex items-center px-3 py-1 text-xs uppercase tracking-wider 
                                 border border-[#E5E5E5] text-[#666666]"
                  >
                    {recommendation.season}
                  </span>
                )}
                {recommendation.confidence_score && (
                  <span
                    className="inline-flex items-center px-3 py-1 text-xs uppercase tracking-wider 
                                 bg-[#1A1A1A] text-white"
                  >
                    {Math.round(recommendation.confidence_score * 100)}% Match
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Complete Outfit List */}
          {recommendation.items.length > 1 && (
            <div className="space-y-4 pt-8 border-t border-[#E5E5E5]">
              <h3 className="text-xs uppercase tracking-[0.3em] text-[#666666]">
                Complete Look
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {recommendation.items.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveItemIndex(index)}
                    className={`aspect-square bg-[#F9F9F9] rounded-sm overflow-hidden 
                              transition-all duration-300 ${
                                index === activeItemIndex
                                  ? "ring-2 ring-[#1A1A1A]"
                                  : "hover:shadow-lg"
                              }`}
                  >
                    <img
                      src={item.image_url}
                      alt={item.name || `Item ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4 pt-8">
            <button
              onClick={onReset}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 
                       border border-[#1A1A1A] text-[#1A1A1A] text-xs uppercase tracking-[0.2em] 
                       font-medium transition-all duration-300 hover:bg-[#1A1A1A] hover:text-white"
            >
              <RotateCcw className="w-4 h-4" />
              New Vibe
            </button>
            <button
              className="flex-1 px-6 py-3 bg-[#1A1A1A] text-white text-xs uppercase tracking-[0.2em] 
                       font-medium transition-all duration-300 hover:bg-black hover:shadow-lg"
            >
              Save Look
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}