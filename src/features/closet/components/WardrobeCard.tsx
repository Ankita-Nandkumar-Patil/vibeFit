'use client';

import React, { useState } from 'react';
import { Heart, Edit2, Calendar } from 'lucide-react';
import type { Database } from '@/types/database.types';

type BaseWardrobeItem = Database["public"]["Tables"]["items"]["Row"];

type WardrobeItem = BaseWardrobeItem & {
  status: "extracting" | "completed" | "failed" | "duplicate";
};

interface WardrobeCardProps {
  item: WardrobeItem;
  onEdit?: (item: WardrobeItem) => void;
  onFavorite?: (item: WardrobeItem) => void;
  onWear?: (item: WardrobeItem) => void;
  // status?: "extracting" | "completed" | "failed";
  onRetry?: (id: string) => void;
}

export default function WardrobeCard({
  item,
  onEdit,
  onFavorite,
  onWear,
  onRetry,
}: WardrobeCardProps) {
  if (item.status === "failed") {
    return (
      <div className="relative border border-amber-200/60 bg-amber-50/40 rounded-xl p-4 flex flex-col justify-between h-[320px] backdrop-blur-sm">
        <div className="flex flex-col gap-2">
          <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-bold">
            ⚠️
          </div>
          <h3 className="font-semibold text-slate-800 text-sm mt-2">
            Analysis Interrupted
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Our fashion engine hit a temporary capacity limit while parsing this
            piece. Your image is safe!
          </p>
        </div>

        <div className="flex flex-col gap-2 mt-4">
          <button
            onClick={() => onRetry?.(item.id)}
            className="w-full py-2 px-3 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            Re-analyze Item
          </button>
          <p className="text-[10px] text-center text-slate-400">
            Or edit manually later
          </p>
        </div>
      </div>
    );
  }

  const [imageLoading, setImageLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFavorite(!isFavorite);
    onFavorite?.(item);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit?.(item);
  };

  const formatCategory = (category: string) => {
    return category.charAt(0).toUpperCase() + category.slice(1);
  };

  const getColorName = (hex: string | null) => {
    if (!hex) return null;
    // Simple color name mapping - in production, use a proper color library
    const colors: Record<string, string> = {
      "#000000": "Black",
      "#FFFFFF": "White",
      "#808080": "Gray",
      "#000080": "Navy",
      "#8B4513": "Brown",
    };
    return colors[hex?.toUpperCase()] || hex;
  };

  return (
    <div className="wardrobe-card group" onClick={() => onWear?.(item)}>
      {/* Image Container */}
      <div className="relative aspect-[3/4] bg-[#F9F9F9] overflow-hidden">
        {imageLoading && <div className="absolute inset-0 skeleton" />}

        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.name}
            className={`w-full h-full object-cover transition-opacity duration-300 ${
              imageLoading ? "opacity-0" : "opacity-100"
            }`}
            onLoad={() => setImageLoading(false)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#CCCCCC]">
            <div className="text-center">
              <div className="text-4xl mb-2">
                {formatCategory(item.category).charAt(0)}
              </div>
              <div className="text-xs uppercase tracking-wider">No Image</div>
            </div>
          </div>
        )}

        {/* Overlay Actions */}
        <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="flex justify-between">
            <button
              onClick={handleEdit}
              className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center transition-transform hover:scale-110"
              aria-label="Edit item"
            >
              <Edit2 className="w-4 h-4 text-[#1A1A1A]" />
            </button>
            <button
              onClick={handleFavorite}
              className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center transition-transform hover:scale-110"
              aria-label="Favorite item"
            >
              <Heart
                className={`w-4 h-4 transition-colors ${
                  isFavorite ? "fill-red-500 text-red-500" : "text-[#1A1A1A]"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Metadata Badges */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="flex flex-wrap gap-2">
            {item.category && (
              <span className="metadata-badge">
                {formatCategory(item.category)}
              </span>
            )}
            {item.color && (
              <span className="metadata-badge">{getColorName(item.color)}</span>
            )}
            {item.occasions && item.occasions.length > 0 && (
              <span className="metadata-badge">{item.occasions[0]}</span>
            )}
          </div>
        </div>
      </div>

      {/* Item Details */}
      <div className="p-4 bg-white">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-sm font-medium">{item.name}</h3>
          {item.brand && (
            <span className="text-xs text-[#999999]">{item.brand}</span>
          )}
        </div>

        {/* AI Tags */}
        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {item.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="text-[10px] uppercase tracking-wider text-[#666666]"
              >
                {tag}
                {index < Math.min(2, item.tags.length - 1) && ","}
              </span>
            ))}
          </div>
        )}

        {/* Wear Tracking */}
        {item.last_worn && (
          <div className="flex items-center gap-2 text-xs text-[#999999]">
            <Calendar className="w-3 h-3" />
            <span>
              Worn {item.wear_count || 0}{" "}
              {item.wear_count === 1 ? "time" : "times"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}