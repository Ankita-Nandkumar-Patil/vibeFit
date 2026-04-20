'use client';

import React, { useState, useEffect, useCallback } from 'react';
import EmptyState from './EmptyState';
import WardrobeCard from './WardrobeCard';
import { createClient } from '@/utils/supabase/client';
import type { Database } from '@/types/database.types';

type WardrobeItem = Database['public']['Tables']['items']['Row'];

interface ClosetGridProps {
  onAddItem?: () => void;
  onEditItem?: (item: WardrobeItem) => void;
}

export default function ClosetGrid({ onAddItem, onEditItem }: ClosetGridProps) {
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  
  // Hardcoded user ID - TODO: Replace with auth context when ready
  const userId = '0a1c549e-e13a-492d-9297-238d7656242a';
  const supabase = createClient();

  // Fetch real data from Supabase
  useEffect(() => {
    const fetchItems = async () => {
      setLoading(true);
      
      try {
        console.log('📦 Fetching wardrobe items for user:', userId);
        
        const { data, error } = await supabase
          .from('items')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(20);
        
        if (error) {
          console.error('❌ Error fetching items:', error);
          setItems([]);
        } else {
          console.log('✅ Fetched items:', data?.length || 0);
          setItems(data || []);
          setHasMore((data?.length || 0) >= 20);
        }
      } catch (err) {
        console.error('❌ Unexpected error:', err);
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, []);

  const loadMore = useCallback(async () => {
    if (!hasMore || isLoadingMore) return;
    
    setIsLoadingMore(true);
    
    try {
      const { data, error } = await supabase
        .from('items')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(page * 20, (page + 1) * 20 - 1);
      
      if (error) {
        console.error('❌ Error loading more items:', error);
      } else if (data) {
        setItems(prev => [...prev, ...data]);
        setPage(prev => prev + 1);
        setHasMore(data.length >= 20);
      }
    } catch (err) {
      console.error('❌ Unexpected error loading more:', err);
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoadingMore, page]);

  // Infinite scroll handler
  useEffect(() => {
    const handleScroll = () => {
      if (window.innerHeight + document.documentElement.scrollTop 
          >= document.documentElement.offsetHeight - 100) {
        loadMore();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loadMore]);

  const handleFavorite = (item: WardrobeItem) => {
    // Implement favorite functionality
    console.log('Favorited:', item.id);
  };

  const handleWear = (item: WardrobeItem) => {
    // Implement wear tracking
    console.log('Worn:', item.id);
  };

  if (loading) {
    return (
      <div className="closet-grid">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="wardrobe-card">
            <div className="aspect-[3/4] skeleton" />
            <div className="p-4">
              <div className="h-4 w-3/4 skeleton mb-2" />
              <div className="h-3 w-1/2 skeleton" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return <EmptyState onAddItem={onAddItem} />;
  }

  return (
    <>
      <div className="closet-grid fade-in">
        {items.map((item) => (
          <WardrobeCard
            key={item.id}
            item={item}
            onEdit={onEditItem}
            onFavorite={handleFavorite}
            onWear={handleWear}
          />
        ))}
      </div>

      {isLoadingMore && (
        <div className="flex justify-center py-8">
          <div className="loading-spinner" />
        </div>
      )}
    </>
  );
}